# Verification and safe test runbook

## Evidence levels

- **Export inspection:** the supplied workflow was inactive. Its node graph shows how messages are routed; it does not establish that Gmail, Gemini, Sheets, or Drive calls succeed.
- **Offline tests:** see the repository test suite and its actual output. Passing local checks does not verify any live Google service, trigger polling, or spreadsheet write.
- **Manual integration evidence:** record the date, n8n version, test case, observed route and outputs from an isolated demo run. The original workflow has [saved execution evidence](../tests/RESULTS.md#verified-from-saved-local-n8n-executions) and [author-reported manual branch results](../tests/RESULTS.md#earlier-manual-runs-reported-by-the-project-author). The cloud-imported copy has not run against live Google services.
- **Automatic end-to-end execution:** not verified. Inactive test runs do not prove unattended Gmail polling. Publishing or activating any workflow is outside this runbook.

## Isolate the test environment

1. Use a separate n8n demo copy imported from the sanitized JSON. Keep it unpublished and inactive. Do not edit or execute the original workflow.
2. Create a disposable Google spreadsheet with separate validated, review, and duplicate tabs, plus a disposable Drive folder. Use the column headers and resource bindings listed in the setup documentation. Do not connect the demo workflow to production Sheets or Drive resources.
3. Bind authorized test-only Gmail, Gemini, Google Sheets and Google Drive credentials to the demo copy. Check permissions using the resource pickers, without exposing credential screens in the recording. Configure the Drive output PDF link for the test audience only; do not make the folder or PDFs public.
4. Use a test inbox containing no real business email. Seed three isolated Gmail messages yourself, or use existing approved fixture messages. This runbook does not authorize sending email. Give each message a unique subject containing `invoice` and attach one corresponding fictional PDF. Run one message at a time. The PDF extraction node expects `attachment_0`, and the restore code references the first input record and first Gmail attachment.
5. If the demo copy needs a tighter Gmail query, add an exact subject or a dedicated label in the copy only. The original query is `subject:invoice has:attachment filename:pdf`. Confirm the selected trigger item and attachment name before running downstream writes. If the installed n8n version cannot manually retrieve the intended Gmail trigger item, replay a sanitized demo item in a disposable test copy and explicitly label the result “replayed trigger input”; do not claim Gmail ingestion.

## Run the cases in order

Capture starting row counts and the number of PDFs in the demo folder. Keep the test inbox and destination views cropped to fixture data only.

| Test | Input | Expected observable result | Live evidence |
| --- | --- | --- | --- |
| T01: valid, new | Fictional `INV-2026-001` with USD 310.75 declared total; start with no matching invoice/supplier pair. | Gemini produces structured fields. JavaScript emits `VALID` without errors. Duplicate lookup finds no match. Drive stores one PDF. Validated tab gains one row with a PDF link. Review and duplicate tabs do not change. | Pending |
| T02: true duplicate | A separate Gmail message with the same PDF, invoice number and supplier after T01 completes. | Validation remains `VALID`; lookup finds the T01 pair; duplicate tab gains one row. Validated tab and Drive folder do not gain another record/PDF. | Pending |
| T03: invalid total | Fictional `INV-2026-002` with USD 250.00 declared total and line arithmetic that disagrees. | Extracted amounts match the source, including USD 250.00. JavaScript emits `REVIEW_REQUIRED` and `Invoice total mismatch`. Review tab gains one row. Validated and duplicate tabs and Drive folder do not change. | Pending |
| T04: PDF link | The sanitized test row from T01. | From the authorized test account, the link opens the same stored fictional PDF. The Drive item remains private. | Pending |
| T05: automatic poll | A new fictional Gmail fixture received while a separately authorized test workflow is actively polling. | New message reaches expected output without manual intervention. | Not run; activation requires explicit approval. |

### What to record

- Capture the input PDF’s visible invoice ID and declared amounts, the Gemini node output, validation status/error, duplicate branch, and before/after rows or file counts.
- For T02, compare counts before and after rather than relying on a duplicate row alone. This verifies only a sequential repeated invoice, not concurrent deduplication, case-folding, or exactly-once behavior.
- For T03, verify that Gemini did not reconcile the mismatch or omit the declared total. A routing result alone is not proof that the correct invoice data was extracted.
- If expected and observed differ, record the actual result and mark the case failed or incomplete. Do not repair the original workflow as part of evidence capture.
- At the end, close the demo session and leave the workflow inactive. Preserve only sanitized evidence, not cloned credentials or raw execution records.

## Result log template

| Case | UTC time / n8n version | Observed branch | Verified side effects | Outcome | Sanitized artifact |
| --- | --- | --- | --- | --- | --- |
| T01 | | | | Not run | |
| T02 | | | | Not run | |
| T03 | | | | Not run | |
| T04 | | | | Not run | |
