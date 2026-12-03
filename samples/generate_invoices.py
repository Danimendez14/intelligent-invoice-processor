"""Generate the two fictional invoice PDFs and the exact-duplicate fixture."""
from decimal import Decimal
from pathlib import Path
from shutil import copyfile

import reportlab
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


HERE = Path(__file__).resolve().parent
FONT_DIR = Path(reportlab.__file__).resolve().parent / "fonts"
pdfmetrics.registerFont(TTFont("InvoiceSans", str(FONT_DIR / "Vera.ttf")))
pdfmetrics.registerFont(TTFont("InvoiceSansBold", str(FONT_DIR / "VeraBd.ttf")))
NAVY = HexColor("#101B2E")
BLUE = HexColor("#225DB1")
MUTED = HexColor("#526078")
LINE = HexColor("#DDE4EE")
PALE = HexColor("#F0F5FB")
MARGIN = 50
RIGHT = letter[0] - MARGIN


def put(pdf, x, y, text, *, size=11, bold=False, colour=NAVY, align="left"):
    pdf.setFont("InvoiceSansBold" if bold else "InvoiceSans", size)
    pdf.setFillColor(colour)
    if align == "right":
        pdf.drawRightString(x, y, text)
    else:
        pdf.drawString(x, y, text)


def rule(pdf, y):
    pdf.setStrokeColor(LINE)
    pdf.setLineWidth(0.7)
    pdf.line(MARGIN, y, RIGHT, y)


def box(pdf, x, y, w, h, colour, radius=0):
    pdf.setFillColor(colour)
    pdf.roundRect(x, y, w, h, radius, stroke=0, fill=1)


def money(value):
    return f"{value:,.2f}"


def invoice(number, filename, rows, total):
    subtotal = sum((Decimal(quantity) * rate for _, quantity, rate in rows), Decimal("0.00"))
    tax = (subtotal * Decimal("0.13")).quantize(Decimal("0.01"))
    pdf = canvas.Canvas(str(HERE / filename), pagesize=letter, invariant=1, pageCompression=1)
    pdf.setTitle(f"Sample Invoice {number}")
    pdf.setAuthor("Intelligent Invoice Processor - fictional fixture")
    pdf.setSubject("Synthetic invoice for portfolio testing only")
    box(pdf, MARGIN, 732, 30, 6, BLUE, 2)
    put(pdf, MARGIN, 696, "Aster Vale Systems LLC", size=22, bold=True)
    put(pdf, MARGIN, 675, "SUPPLIER", size=9, bold=True, colour=MUTED)
    put(pdf, RIGHT, 696, "INVOICE", size=24, bold=True, align="right")
    put(pdf, RIGHT, 675, number, size=12, bold=True, colour=BLUE, align="right")
    rule(pdf, 650)
    put(pdf, MARGIN, 624, "BILL TO", size=9, bold=True, colour=MUTED)
    put(pdf, MARGIN, 602, "Cobalt Finch Studio LLC", size=12, bold=True)
    put(pdf, 353, 624, "ISSUE DATE", size=9, bold=True, colour=MUTED)
    put(pdf, 353, 602, "02-12-2026", size=12, bold=True)
    put(pdf, 353, 579, "DUE DATE", size=9, bold=True, colour=MUTED)
    put(pdf, 353, 563, "01-01-2027", size=10, bold=True)
    put(pdf, RIGHT, 624, "CURRENCY", size=9, bold=True, colour=MUTED, align="right")
    put(pdf, RIGHT, 602, "USD", size=12, bold=True, align="right")
    box(pdf, MARGIN, 511, RIGHT - MARGIN, 34, NAVY, 5)
    put(pdf, MARGIN + 13, 524, "DESCRIPTION", size=9, bold=True, colour=white)
    put(pdf, 352, 524, "QTY", size=9, bold=True, colour=white, align="right")
    put(pdf, 447, 524, "UNIT PRICE", size=9, bold=True, colour=white, align="right")
    put(pdf, RIGHT - 13, 524, "AMOUNT", size=9, bold=True, colour=white, align="right")
    for index, (description, quantity, rate) in enumerate(rows):
        y = 486 - index * 42
        put(pdf, MARGIN + 13, y, description)
        put(pdf, 352, y, str(quantity), align="right")
        put(pdf, 447, y, money(rate), align="right")
        put(pdf, RIGHT - 13, y, money(Decimal(quantity) * rate), align="right")
        rule(pdf, y - 15)
    put(pdf, 354, 384, "Subtotal", colour=MUTED)
    put(pdf, RIGHT - 13, 384, money(subtotal), align="right")
    put(pdf, 354, 357, "Tax (13%)", colour=MUTED)
    put(pdf, RIGHT - 13, 357, money(tax), align="right")
    box(pdf, 342, 294, RIGHT - 342, 43, PALE, 5)
    put(pdf, 354, 310, "Total (USD)", size=12, bold=True)
    put(pdf, RIGHT - 13, 310, money(total), size=16, bold=True, align="right")
    rule(pdf, 96)
    put(pdf, MARGIN, 74, "FICTIONAL TEST INVOICE", size=9, bold=True, colour=BLUE)
    put(pdf, MARGIN, 58, "Sample data only. Not payable.", size=9, colour=MUTED)
    pdf.showPage()
    pdf.save()


def main():
    invoice(
        "INV-2026-001",
        "INV-2026-001-valid.pdf",
        [("Workflow configuration", 2, Decimal("95.00")),
         ("Data mapping review", 1, Decimal("85.00"))],
        Decimal("310.75"),
    )
    copyfile(HERE / "INV-2026-001-valid.pdf", HERE / "INV-2026-001-duplicate.pdf")
    invoice(
        "INV-2026-002",
        "INV-2026-002-total-mismatch.pdf",
        [("Automation setup", 1, Decimal("150.00")),
         ("Validation review", 2, Decimal("25.00"))],
        Decimal("250.00"),
    )


if __name__ == "__main__":
    main()
