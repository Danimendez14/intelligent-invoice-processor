# Demonstration storyboard

**Target runtime:** 125 seconds. **Language:** English. **Format:** 1920 × 1080, 30 fps, H.264 MP4; use high-contrast captions, no background music needed. Screen capture is the source of evidence; title cards, clean cuts, and light zooms may clarify it without replacing it.

This is an editing and caption script, not a completed demonstration. Use claims about outcomes only when the underlying recording and case checks verify them. If Gmail is replayed or any route is unavailable, revise the relevant caption and keep that limitation visible.

| Time | Shot direction | English caption script |
| --- | --- | --- |
| 0:00–0:08 | Minimal title card, then transition to the actual n8n canvas. | Intelligent Invoice Processor. Controlled demonstration using fictional invoices. |
| 0:08–0:21 | Show the full n8n workflow. Highlight the path from intake through extraction, validation, and the three outcomes. | Gmail intake, Gemini extraction, JavaScript validation, then Sheets and Drive. |
| 0:21–0:33 | Show the seeded message and its one fixture attachment in the test inbox. Cut to the actual trigger item. | A test Gmail message supplies a PDF attachment. The workflow stays inactive; this run is started manually. |
| 0:33–0:49 | Show the completed Information Extractor output and the corresponding PDF fields. Include the attached Gemini model in the canvas. | Gemini maps invoice text to structured fields: supplier, dates, currency, and amounts. |
| 0:49–1:03 | Zoom on the validation node and the observed `VALID` output for T01. | JavaScript checks required fields, date format, and whether subtotal plus tax matches the total. |
| 1:03–1:20 | Show the private test Drive folder and the new Sheets row. Mask the address bar and target link; optionally show the PDF opening after a hard cut. | The valid PDF is stored in Drive, and a validated row links to the source file. |
| 1:20–1:39 | Show T02 with a separate test message carrying the same invoice and supplier. Compare the counts; show the duplicate tab. | The repeated invoice is logged as a duplicate. No second validated row or PDF is created in this test. |
| 1:39–1:53 | Show T03 with declared vs. computed amounts, then its review row. If the route was not verified, omit this shot and add the revised closing caption below. | A total mismatch routes the invoice to manual review. |
| 1:53–2:05 | End on the workflow and a concise summary of observed results. | Controlled manual runs. Automatic Gmail polling has not been verified. |

For a replayed trigger input, replace the 0:21–0:33 caption with “This run replays a sanitized test attachment. Gmail intake was not verified in this run.” If review is unverified, omit that shot, shift the closing earlier, and add “Manual review is implemented in the workflow but was not verified in this demo.”

Use consistent typography, generous margins and the same dark/neutral palette throughout. Use no claims about processing speed, productivity savings, extraction accuracy, or duplicate prevention under concurrency unless specifically tested and measured.
