# Verification results

## Verified offline

The repository test suite ran successfully with Node.js v24.22.3 on December 3, 2026.

```text
node --test tests/workflow.test.cjs
tests: 11
passed: 11
failed: 0
skipped: 0
```

The suite executes the JavaScript extracted directly from the exported `Validate Invoice` and `Restore Invoice Data` Code nodes. It uses synthetic JSON and a mock attachment reference, not an n8n runtime or a Google account.

| Check | Observed outcome |
| --- | --- |
| Fictional invoice INV-2026-001: USD 275.00 + 35.75 = 310.75 | `VALID`; no validation errors |
| Fictional invoice INV-2026-002: USD 200.00 + 26.00 vs. declared 250.00 | `REVIEW_REQUIRED`; `Invoice total mismatch` |
| Decimal reconciliation, including 0.10 + 0.20 | Accepted after integer-cent comparison |
| Missing, malformed, or impossible fields | Routed to review by the Code node |
| One invoice and original attachment reference | Restored by the Code node with mocked n8n inputs |
| Workflow graph and resource configuration | Review, duplicate, and successful branches are wired as documented; duplicate lookup declares both invoice number and supplier name |
| Public export hygiene | Inactive, no pinned data, no credential references or live Google resource locations |

The sample PDFs were also inspected using Poppler `pdftotext`. The supplier, invoice numbers, dates, and declared totals match the test fixtures. The repeat PDF is byte-for-byte identical to the valid PDF (`cmp` returned exit code 0). This checks fixture content, not the n8n PDF extraction node.

## Verified n8n import

Imported one workflow into a disposable n8n 2.49.9 instance using the official CLI. Re-export confirmed all 15 nodes, the same connection graph, no credential bindings, and inactive status. This is an import check only. No trigger or Google/Gemini node was executed in that instance.

## Verified from saved local n8n executions

The original workflow was inspected read-only. No new execution was triggered.

| Saved run | Observed evidence | Limit |
| --- | --- | --- |
| Valid synthetic invoice, INV-2026-003 | Gemini output contained subtotal USD 450.00, tax USD 58.50, and total USD 508.50; JavaScript emitted `VALID` with no errors. The Drive node returned the PDF and the validated Sheets append returned a populated `pdf_link` whose file identifier matched the upload result. | This records node outputs, not automatic polling, production readiness, or public link access. |
| Duplicate path | The execution reached the Duplicates append, while the Drive upload and Invoices append did not execute. | A single saved branch execution does not establish concurrent deduplication or exactly-once behavior. |

## Earlier manual runs reported by the project author

These are first-hand reports from isolated, step-by-step checks on the original local workflow. They were not independently reproduced for this repository and are not proof that the sanitized export runs end to end.

| Date (UTC) | Case | Author-reported result | Not established |
| --- | --- | --- | --- |
| 2026-12-03 | Valid invoice, INV-2026-003 | The PDF opened from its link in the Invoices row. | Unattended Gmail polling and successful execution of the complete imported copy. |
| 2026-12-03 | Repeat of INV-2026-003 | A Duplicates row appeared; Invoices did not gain a second row. | Drive folder count before and after the repeat; concurrent behavior. |
| 2026-12-02 | Mismatched total, INV-2026-002 | Review Queue showed the total mismatch and manual review reason. | This run predates the latest export. |

## Not yet verified

The cloud-imported copy did not exercise Gmail polling, PDF extraction, Gemini, OAuth, Sheets or Drive. The routing and link checks above are structural, not evidence of a duplicate row, an uploaded file, or a supported credential configuration. Full unattended end-to-end execution is pending.

For a live check, use a separate inactive workflow copy, synthetic inputs, a dedicated test workbook and Drive folder, and controlled manual executions. Verify the first nonduplicate appears once in `Invoices` with a working `pdf_link`; a repeat with the same supplier and invoice number adds only a `Duplicates` row; and the mismatched invoice adds only a `Review Queue` row. Check the Drive folder after each run. Do not activate the original workflow to collect evidence.
