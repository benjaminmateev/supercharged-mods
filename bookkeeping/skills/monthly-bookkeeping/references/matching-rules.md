# Matching Rules

Matching a statement transaction to a receipt PDF is reasoning, not string equality. Compare four signals — amount, date proximity, merchant name, reference numbers — and weigh them together. Two strong signals (e.g. exact amount + merchant in the PDF text) usually suffice; one weak signal never does. When unsure, mark the item unresolved instead of guessing — a documented gap costs the user a minute; a wrong attachment costs their accountant an hour.

## Foreign currency + card fees

Cards convert foreign amounts at the daily rate **and add an FX fee** (typically 1–2% depending on the card; exact values in CONFIG.md). The receipt shows the original currency; the statement shows the converted amount incl. fee.

- Receipt: $100 USD → card statement: ~92 € (exchange rate plus a 2% fee)
- A naive comparison says 100 ≠ 92 → no match. You must compute the expected converted amount (approximate rate for that date × (1 + fee)) and accept matches within a few percent tolerance.
- Statements often print the original FX amount next to the booked amount — if so, match on the FX amount directly (much more reliable).

## Batch charges (Amazon, Apple, marketplaces)

Amazon and similar merchants combine several orders into ONE card charge. Three orders of €10, €20, €15 appear as one €45 charge.

1. Collect all candidate receipts from that merchant with order dates near the purchase date
2. Look for a subset whose amounts sum to the charge
3. Allow cent-level rounding differences (€45.00 charged vs €45.12 summed is plausible)
4. Attach ALL receipts of the matching subset to that one transaction

## Subscriptions & renewals

Monthly SaaS/cloud/hosting charges have two quirks:

1. **Invoice date ≠ charge date** — the invoice is often created weeks before the card is charged (invoice May 1, charged June 1). Widen the date window for known subscriptions; the previous-month folder search exists largely for this.
2. **Invoice arrives ONLY by email** — no portal, no letter. If a known subscription's receipt isn't in the filesystem, go straight to the email search.

Record recurring patterns in CONFIG.md ("Example SaaS: €10 every month") — next month's run gets faster and more accurate.

## Multiple receipts with the same amount

Two different €10 subscriptions can't be told apart by amount. Extract the invoice date from each PDF's text and match against the purchase date; check the merchant name in the PDF body as the tiebreaker. If still ambiguous, mark unresolved and ask.

## What never has a receipt

Card fees, interest, refunds (skip at extraction), and some micro-charges that no vendor documents as a PDF. Track the recurring ones in CONFIG.md as accepted gaps so you stop searching for them every month.
