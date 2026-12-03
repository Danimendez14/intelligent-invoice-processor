# Fictional invoice fixtures

These PDFs contain invented supplier and buyer names and financial data. They are not payable and contain no payment details. The results below are **test expectations**, not a record of an n8n execution.

| PDF | Input | Expected result in an isolated test workspace |
| --- | --- | --- |
| [Valid invoice](INV-2026-001-valid.pdf) | Aster Vale Systems LLC, INV-2026-001; USD 275.00 subtotal + USD 35.75 tax = USD 310.75 | If the invoice key is new, archive the PDF and add one validated row with a link to the archived file. |
| [Duplicate invoice](INV-2026-001-duplicate.pdf) | A byte-for-byte copy of the valid invoice with a different filename | Run after the valid invoice has registered. Log the repeat in the duplicates tab; do not add another validated row or archive a second PDF. |
| [Total mismatch](INV-2026-002-total-mismatch.pdf) | Aster Vale Systems LLC, INV-2026-002; USD 200.00 subtotal + USD 26.00 tax = USD 226.00, but the PDF declares USD 250.00 | Route to manual review. Do not add a validated row or archive it in the validated-invoices folder. |

Use a clean test spreadsheet and a separate Drive folder. When testing the Gmail path with an authorized test mailbox, use the word `invoice` in the subject and attach one PDF per message. The date printed in the fixtures is in `DD-MM-YYYY` format.

## Regenerate the PDFs

```sh
python -m pip install reportlab==4.4.9
python samples/generate_invoices.py
```

The generator uses fixed PDF metadata for reproducible output with the pinned dependency, and copies the valid PDF byte for byte for the duplicate case.
