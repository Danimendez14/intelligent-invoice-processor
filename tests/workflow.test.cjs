const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const workflowFile = path.join(__dirname, '../workflow/intelligent-invoice-processor.json');
const workflowSource = fs.readFileSync(workflowFile, 'utf8');
const workflow = JSON.parse(workflowSource);
const byName = new Map(workflow.nodes.map(node => [node.name, node]));

const validInvoice = Object.freeze({
  invoice_number: 'INV-2026-001',
  supplier_name: 'Aster Vale Systems LLC',
  invoice_date: '02-12-2026',
  due_date: '01-01-2027',
  currency: 'USD',
  subtotal: 275,
  tax: 35.75,
  total: 310.75,
});
const mismatchInvoice = Object.freeze({
  ...validInvoice,
  invoice_number: 'INV-2026-002',
  subtotal: 200,
  tax: 26,
  total: 250,
});

// Run the literal JavaScript stored in the workflow against local fixtures.
// This context models only the n8n APIs the two Code nodes use.
function runCodeNode(name, globals) {
  const code = byName.get(name).parameters.jsCode;
  const result = vm.runInNewContext('(function () {\n' + code + '\n})()', globals, {
    timeout: 1000,
    contextCodeGeneration: { strings: false, wasm: false },
  });
  return JSON.parse(JSON.stringify(result));
}

function validate(...invoices) {
  return runCodeNode('Validate Invoice', {
    $input: { all: () => invoices.map(output => ({ json: { output } })) },
  });
}

function next(name, port = 'main', output = 0) {
  return workflow.connections[name][port][output].map(edge => edge.node);
}

test('valid fixture is accepted and keeps normalized values and pairing', () => {
  const [item] = validate(validInvoice);
  assert.equal(item.json.validation_status, 'VALID');
  assert.deepEqual(item.json.validation_errors, []);
  assert.equal(item.json.total, 310.75);
  assert.deepEqual(item.pairedItem, { item: 0 });
  assert.match(item.json.processed_at, /^\d{4}-\d{2}-\d{2}T.*Z$/);
});

test('mismatched invoice is routed to review by the actual JavaScript', () => {
  const [item] = validate(mismatchInvoice);
  assert.equal(item.json.validation_status, 'REVIEW_REQUIRED');
  assert.deepEqual(item.json.validation_errors, ['Invoice total mismatch']);
});

test('cent arithmetic accepts 0.10 + 0.20 = 0.30', () => {
  const [item] = validate({ ...validInvoice, subtotal: 0.1, tax: 0.2, total: 0.3 });
  assert.equal(item.json.validation_status, 'VALID');
});

test('missing supplier, impossible date, wrong currency format, and string amounts require review', () => {
  const broken = { ...validInvoice, supplier_name: ' ', invoice_date: '31-02-2026', currency: 'usd', total: '310.75' };
  const [item] = validate(broken);
  assert.equal(item.json.validation_status, 'REVIEW_REQUIRED');
  assert.deepEqual(item.json.validation_errors, [
    'Missing field: supplier_name',
    'Invalid invoice date',
    'Invalid currency format',
    'Invalid monetary amounts',
  ]);
});

test('invalid year leap day and alternate YYYY-MM-DD date require review', () => {
  const [item] = validate({ ...validInvoice, invoice_date: '29-02-2026', due_date: '2026-12-31' });
  assert.deepEqual(item.json.validation_errors, ['Invalid invoice date', 'Invalid due date']);
});

test('missing extracted payload requires review without throwing', () => {
  const [item] = validate(undefined);
  assert.equal(item.json.validation_status, 'REVIEW_REQUIRED');
  assert.equal(item.json.validation_errors.length, 12);
});

test('validation keeps input ordering and n8n pairedItem indices', () => {
  const entries = validate(validInvoice, mismatchInvoice);
  assert.deepEqual(entries.map(x => x.pairedItem.item), [0, 1]);
  assert.deepEqual(entries.map(x => x.json.validation_status), ['VALID', 'REVIEW_REQUIRED']);
});

test('restore node recovers one invoice and its original attachment reference', () => {
  const [{ json }] = validate(validInvoice);
  const originalAttachment = { attachment_0: { data: 'fixture-reference', mimeType: 'application/pdf' } };
  const previousNodes = {
    'Validate Invoice': { json },
    'Gmail Trigger': { binary: originalAttachment },
  };
  const result = runCodeNode('Restore Invoice Data', {
    $: name => ({ first: () => previousNodes[name] }),
  });
  assert.deepEqual(result, [{ json, binary: originalAttachment }]);
  assert.equal(byName.get('Upload file').parameters.inputDataFieldName, 'attachment_0');
  assert.equal(byName.get('Upload file').parameters.options.simplifyOutput, false);
});

test('workflow graph references existing nodes and separates valid, review, and duplicate paths', () => {
  assert.equal(byName.size, workflow.nodes.length);
  for (const [name, ports] of Object.entries(workflow.connections)) {
    assert.ok(byName.has(name), name);
    for (const branches of Object.values(ports)) {
      for (const edges of branches) {
        for (const edge of edges) assert.ok(byName.has(edge.node), edge.node);
      }
    }
  }
  assert.deepEqual(next('Gmail Trigger'), ['Extract from File']);
  assert.deepEqual(next('Extract from File'), ['Information Extractor']);
  assert.deepEqual(next('Google Gemini Chat Model', 'ai_languageModel'), ['Information Extractor']);
  assert.deepEqual(next('Information Extractor'), ['Validate Invoice']);
  assert.deepEqual(next('Validate Invoice'), ['If']);
  assert.deepEqual(next('If'), ['Check Duplicate Invoice']);
  assert.deepEqual(next('If', 'main', 1), ['Edit Fields']);
  assert.deepEqual(next('Edit Fields'), ['Append row in sheet1']);
  assert.deepEqual(next('Check Duplicate Invoice'), ['If Its Duplicate']);
  assert.deepEqual(next('If Its Duplicate'), ['Append row in sheet2']);
  assert.deepEqual(next('If Its Duplicate', 'main', 1), ['Restore Invoice Data']);
  assert.deepEqual(next('Restore Invoice Data'), ['Upload file']);
  assert.deepEqual(next('Upload file'), ['Append row in sheet']);
});

test('duplicate check and destination mapping declare the expected keys and outputs', () => {
  const lookup = byName.get('Check Duplicate Invoice');
  assert.equal(lookup.alwaysOutputData, true);
  assert.deepEqual(lookup.parameters.filtersUI.values.map(x => x.lookupColumn), [
    'invoice_number', 'supplier_name',
  ]);
  assert.equal(lookup.parameters.sheetName.value, 'Invoices');
  const duplicateIf = byName.get('If Its Duplicate').parameters.conditions.conditions[0];
  assert.equal(duplicateIf.leftValue, '={{ $json.invoice_number }}');
  assert.equal(duplicateIf.operator.operation, 'exists');
  assert.equal(byName.get('Append row in sheet2').parameters.sheetName.value, 'Duplicates');
  assert.equal(byName.get('Append row in sheet2').parameters.columns.value.validation_status, 'DUPLICATE');
  assert.equal(byName.get('Append row in sheet1').parameters.sheetName.value, 'Review Queue');
  assert.equal(byName.get('Append row in sheet').parameters.columns.value.pdf_link, '={{ $json.webViewLink }}');
});

test('public export remains inactive with empty pin data and no private locator metadata', () => {
  assert.equal(workflow.active, false);
  assert.deepEqual(workflow.pinData, {});
  assert.deepEqual(workflow.tags, []);
  assert.ok(!('id' in workflow) && !('meta' in workflow) && !('versionId' in workflow));
  const ids = workflow.nodes.map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const node of workflow.nodes) {
    assert.ok(!('credentials' in node));
    for (const [key, location] of Object.entries(node.parameters)) {
      if (!location || location.__rl !== true) continue;
      assert.deepEqual(Object.keys(location).sort(), ['__rl', 'mode', 'value']);
      if (key === 'documentId') assert.equal(location.value, 'SET_SPREADSHEET_ID');
      if (key === 'folderId') assert.equal(location.value, 'SET_VALIDATED_FOLDER_ID');
    }
  }
  assert.doesNotMatch(workflowSource, /https?:\/\/|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|AIza[\w-]{20,}|ya29\./i);
});
