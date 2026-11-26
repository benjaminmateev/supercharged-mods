# Statement & Bank-Export Parsing

## Credit-card statement PDFs

Always extract with layout preserved:

```bash
pdftotext -layout statement.pdf - | head -200
```

`-layout` keeps the table columns (date / description / amount) aligned; without it they scramble. Use PyMuPDF (`fitz`) only when you need programmatic page access — for text extraction `pdftotext` suffices.

Every issuer formats differently. The first time you see a new card, extract a sample statement and record in CONFIG.md:

- How date / description / amount columns are arranged
- Which lines are headers, subtotals, carry-overs (ignore them)
- Whether an original-foreign-currency column exists
- How multiple cards on one account are separated (filter to business cards only, by card number or holder name)

Known quirks:
- **Multi-column statements** (common with charge cards): need `-layout`; charges often post in the following month
- **Bank-issued cards**: structure varies by bank; usually a simpler single table

Fields to extract per transaction: booking date, purchase date (often differs — hotel booked on the 3rd, charged on the 5th), merchant/description, billed amount, original FX amount if shown.

Skip: refunds/credits (reversals, not purchases), the card's own monthly/annual fees, interest, late fees — none have an external receipt.

## Bank CSV exports

Bank exports vary wildly. Standard pitfalls, especially with German banks:

- **Encoding**: often Latin-1/ISO-8859-1, not UTF-8 — umlauts break otherwise. Detect first (`chardet`, or try UTF-8 and fall back).
- **Delimiter**: semicolon in German-format CSV.
- **Numbers**: `1.000,00` = one thousand (dot = thousands separator, comma = decimal).
- Some banks prepend metadata lines before the header row — skip until the real header.

```python
import csv

with open("transactions.csv", encoding="latin-1") as f:
    for row in csv.reader(f, delimiter=";"):
        # date, counterparty, reference/purpose, amount, ...
        ...
```

The reference/purpose field (Verwendungszweck) frequently contains the invoice number — a strong matching signal.
