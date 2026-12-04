# Demo media

**[Watch the 60-second product teaser](intelligent-invoice-processor-60s.mp4).** The short cut introduces Gmail intake, Gemini extraction, JavaScript validation, Drive storage, Sheets logging, and duplicate routing using recorded n8n footage and redacted test results.

**[Watch the full 1:39 screen walkthrough](intelligent-invoice-processor-demo.mp4).** The video combines a real Windows recording of the n8n interface with redacted stills from saved executions. English captions explain each step. The footage shows fictional test data and saved results, not a fresh automatic run; Gmail polling remains untested.

The **2:02 captioned walkthrough** is assembled from eight authentic, redacted screenshots of the original n8n editor and saved executions. It is not live footage of a new run. The Drive and Sheets screens show saved n8n node outputs, not direct Google Drive or Google Sheets UI.

| Screenshot | What it shows |
| --- | --- |
| [Workflow canvas](01-workflow.png) | Complete original workflow and all three routes |
| [Gemini extraction](02-extraction.png) | Actual structured output for synthetic invoice INV-2026-003 |
| [JavaScript validation](03-validation.png) | Actual validator and `VALID` output |
| [Duplicate execution](04-duplicate-execution.png) | Stored run reached duplicate append but skipped Drive and the main ledger |
| [Valid execution](05-valid-execution.png) | Stored run reached Drive upload and validated Sheets append |
| [Drive node result](06-drive-result.png) | The uploaded synthetic PDF and PDF MIME type; private identifiers masked |
| [Validated Sheets node result](07-validated-sheet.png) | Validated record and masked source link |
| [Duplicate Sheets node result](08-duplicate-log.png) | `DUPLICATE` output for the same invoice and supplier |

Watch the [walkthrough MP4](intelligent-invoice-processor-walkthrough.mp4). See [verified results](../tests/RESULTS.md) for the distinction between these screenshots, prior author-reported manual review, and the untested automatic trigger. The [storyboard](storyboard.md) describes a future live recording.

## Capture checklist

Use a clean 1920 × 1080 window or crop. Export stills as lossless PNG. Keep the same zoom, dark/light theme, safe margins and accent color across captures. For a dense graph, use one full-canvas view and separate readable node detail shots.

| Suggested screenshot | Actual evidence required |
| --- | --- |
| `01-workflow.png` | Complete n8n canvas, all processing and exception branches visible. |
| `02-extraction.png` | Information Extractor output for a fictional PDF, with the Gemini model relationship shown. |
| `03-validation.png` | JavaScript validation node and one observed result, without original input/output from real invoices. |
| `04-duplicate-decision.png` | Both invoice number and supplier filters and the true branch from the repeated fixture. |
| `05-successful-execution.png` | Actual controlled execution with the valid path shown through Drive and Sheets. |
| `06-validated-sheet.png` | The fixture row and PDF link column; mask the address and link target. |
| `07-drive-storage.png` | One fictional PDF stored in the test folder, without the folder URL, account, or file identifier. |
| `08-duplicate-log.png` | The duplicate tab has a new row and the validated count is unchanged after the replay. |
| `09-manual-review.png` | Actual review row and the total mismatch reason, only if verified. |

## Publication gate

- Record only a dedicated test account and fictional data. Prefer cropping sensitive UI out before capture, then apply permanent opaque redactions to remaining identifiers.
- Hide inbox account/profile labels, browser chrome, OAuth screens, API keys, credential names/IDs, private path or host names, workspace/workflow/execution identifiers, spreadsheet and Drive IDs/URLs, linked PDF targets, API requests, unrelated rows, and notifications. A PDF-link column may be visible with the URL covered.
- Inspect the entire exported video, including cuts, fades, hover tooltips, navigation flashes, subtitles, thumbnails and frame edges. Render the redactions into the pixels; do not share the editable overlays or unredacted source.
- Review audio, if present, for private names or addresses. Strip embedded recording metadata and chapters that expose local names or paths. Confirm that exported captions and filenames contain fictional information only.
- Keep published media separate from private source recordings. Do not label an isolated manual run as an automatic production run. Omit any unverified behavior rather than recreating it artificially.
