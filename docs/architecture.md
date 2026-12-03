# Architecture and operating limits

![Routing overview showing the validated, duplicate, and manual-review branches](architecture.svg)

This is an architecture diagram derived from the workflow graph, not an execution screenshot. Its [Graphviz source](architecture.dot) is included.

## Design decisions

1. **Separate extraction from validation.** The PDF node extracts text; Gemini maps text to fields. The JavaScript node independently checks whether the result is fit for automated routing.
2. **Keep the source document.** The validated branch restores the original attachment binary, uploads it to Drive, then writes the resulting file reference to the ledger.
3. **Make exceptions visible.** Invalid and duplicate results go to different tabs so they can be reviewed without polluting the validated ledger.

## Data flow and trust boundaries

```mermaid
flowchart TB
    subgraph Google["Google services"]
      Gmail["Gmail: synthetic test inbox"]
      Gemini["Gemini: extracted PDF text"]
      Sheets["Sheets: ledger and exception tabs"]
      Drive["Drive: restricted archive"]
    end
    subgraph Local["Local Docker instance"]
      Input["Read attachment and extract text"]
      Extract["Map model response"]
      Validate["Validate and route"]
      Archive["Restore and upload source PDF"]
    end
    Gmail --> Input
    Input --> Gemini
    Gemini --> Extract
    Extract --> Validate
    Validate <-->|"lookup and writes"| Sheets
    Validate --> Archive
    Archive --> Drive
    Drive -->|"returned file link"| Archive
    Archive --> Sheets
```

Local hosting does not mean all data stays local: Gemini receives extracted document text, and configured Google services receive data or artifacts for their stage. Use fictional samples for public demos and confirm organizational policy before processing real invoices.

## Record contract

| Field | Representation |
| --- | --- |
| `invoice_number`, `supplier_name` | Strings; together they form the Sheets lookup key |
| `invoice_date`, `due_date` | Valid calendar dates as `DD-MM-YYYY` |
| `currency` | Three uppercase letters; the validator checks the format, not membership in a currency registry |
| `subtotal`, `tax`, `total` | JSON numbers; validation checks that separately rounded subtotal and tax cents equal rounded total cents |
| `validation_status`, `validation_errors`, `processed_at` | Added by JavaScript |
| `review_reason` | Added only on the manual-review branch |
| `pdf_link` | Drive's returned `webViewLink` mapped to the validated ledger; verify it is returned and opens for authorized users |

## Failure modes

| Failure | Operational consequence |
| --- | --- |
| No extractable text or model error before validation | May fail the run before a reviewer row is created; consider OCR and an execution-error route. |
| Multiple attachments or grouped invoices | The export only wires `attachment_0` and restores the first item's data. Test one invoice per isolated run. |
| Two simultaneous first-seen invoices with the same key | Both may pass lookup; Sheets writes and Drive upload are not a transaction. |
| Drive succeeds but ledger append fails | File may remain without a ledger row; reconcile or implement an idempotent archive/write path. |
| Drive output omits `webViewLink` | A ledger row may not link to its source. Confirm required output fields and sharing permissions in the test instance. |
