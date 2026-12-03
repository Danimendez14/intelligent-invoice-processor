# Demo media

Authentic screenshots and the edited video are pending access to the local n8n setup or a recording from a safely isolated demo. This directory does not contain simulated evidence. See [verification](../docs/verification.md) and the [storyboard and English captions](storyboard.md).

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
