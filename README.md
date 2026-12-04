# Intelligent Invoice Processor

A local n8n workflow that turns invoice PDFs into structured records. Gemini extracts the fields; JavaScript checks the dates, currency format, numeric types, and invoice arithmetic before the workflow routes each record to Google Sheets or Google Drive.

## 60-second demo

[![Watch the 60-second Intelligent Invoice Processor demo](media/teaser-cover.jpg)](media/intelligent-invoice-processor-60s.mp4)

[Watch the demo (1:00)](media/intelligent-invoice-processor-60s.mp4) · [Full screen walkthrough (1:39)](media/intelligent-invoice-processor-demo.mp4)

Recorded from saved n8n executions with fictional invoice data. Automatic Gmail polling was not tested.

**Status:** Portfolio edition. The workflow is intentionally unpublished. The repository separates checks that can run offline from live Google integration tests and the fully automatic Gmail-to-Drive-to-Sheets run.

## What the workflow does

| Route | Condition | Output |
| --- | --- | --- |
| Validated | Validation passes and the invoice number and supplier name do not match an existing row | Upload the PDF to Drive, then append the validated data and returned file link to **Invoices**. |
| Duplicate | The invoice number and supplier name match an existing row | Write a record to **Duplicates** without adding another main invoice or uploading a PDF on that branch. |
| Manual review | Required data, formats, or arithmetic fail validation | Add the extracted record and review reason to **Review Queue**. No validated row is written. |

The table describes the export's wiring, not a claim that all integrations have been exercised together. **11 offline checks passed**, and an import/re-export in n8n 2.49.9 preserved all 15 nodes and the connection graph without activating the workflow. Read-only inspection of saved local runs verified valid and duplicate routing. See [test results](tests/RESULTS.md) for the evidence and its limits, or use the [verification checklist](docs/verification.md) to reproduce it.

## Architecture

```mermaid
flowchart LR
    G["Gmail: invoice PDF"] --> P["Extract PDF text"]
    P --> E["Extract eight fields"]
    M["Gemini model"] -.-> E
    E --> V["JavaScript validation"]
    V --> C{"Valid?"}
    C -- No --> R["Sheets: Review Queue"]
    C -- Yes --> D{"Invoice + supplier found?"}
    D -- Yes --> X["Sheets: Duplicates"]
    D -- No --> B["Restore original PDF"]
    B --> F["Drive: Validated Invoices"]
    F --> S["Sheets: Invoices + file link"]
```

See [architecture and design trade-offs](docs/architecture.md) for the data contract, operational boundaries, and failure modes.

## Get started

1. Start a separate local n8n instance with Docker, or use an existing **test** instance. See [installation and configuration](docs/setup.md).
2. Import the [sanitized workflow](workflow/intelligent-invoice-processor.json). Leave it unpublished and select your own credentials, spreadsheet tabs, and Drive folder.
3. Use the [fictional invoice PDFs](samples/) and follow the [manual verification runbook](docs/verification.md). No test requires sending email from the workflow.
4. See [authentic screenshots and the captioned walkthrough](media/) for the saved valid and duplicate executions.

## Technologies

| Technology | Role |
| --- | --- |
| n8n and Docker | Workflow orchestration and local deployment |
| Google Gemini AI | Structured extraction from text extracted from a PDF |
| Gmail API | Filtered read-side invoice intake |
| Google Sheets API | Invoice ledger, manual-review queue, and duplicate log |
| Google Drive API | Archive the source PDF and return a reference for the ledger |
| JavaScript and JSON | Deterministic validation, workflow data, and the portable export |

## Run the offline tests

With Node.js 22 or later:

```sh
node --test tests/workflow.test.cjs
```

No Gmail, Gemini, Sheets, Drive, Docker, or n8n credentials are required for these tests.

## Where it fits

- **Accounts payable intake:** turn a recurring invoice email queue into a ledger with source documents.
- **Bookkeeping preparation:** flag inconsistent totals and repeated records before they enter the main sheet.
- **Operations handoff:** give reviewers separate queues without granting access to the original workflow editor.

The workflow does not approve payments, post journal entries, or replace human review.

## Reliability, security, and next steps

- The current flow reads the first attachment slot and is best tested one invoice per execution. Scanned PDFs without a text layer need an OCR path.
- Duplicate lookup is a spreadsheet check, not an atomic uniqueness guarantee. Concurrent executions can race. A database unique constraint on a normalized supplier/invoice key would make this stronger.
- A Drive upload can succeed before a Sheets append fails. A retry-safe archive strategy, reconciliation job, and error workflow would prevent or detect orphaned PDFs.
- Additional improvements: normalize supplier names, handle multiple PDFs per message, add retry/backoff and structured error logs, support tax/discount/rounding variants, and add human review for low-confidence extractions.
- Keep the imported workflow unpublished until testing and explicit authorization to publish. Never commit credential files, real invoice contents, execution exports, or raw recordings. A Drive link does not change Drive permissions.

**License recommendation:** MIT for the original workflow, scripts, and documentation, subject to the owner's approval. This repository draft does not grant a license to third-party services or their assets. See [GitHub's licensing guide](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository).
