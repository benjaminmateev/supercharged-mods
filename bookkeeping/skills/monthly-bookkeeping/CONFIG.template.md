# Monthly Bookkeeping — Personal Configuration

<!-- Copy this file to CONFIG.md and fill it in during the setup interview.
     NEVER put credentials in this file — only pointers to where they live.
     Multiple companies? Duplicate the whole file per entity (CONFIG.<entity>.md)
     or add one "Entity" block per company below. -->

## Entity

- Name: `<company name>`
- Output folder for finished months: `<path>`

## Folders

| Purpose | Path |
|---|---|
| Staging/inbox (new invoices land here first) | `<path or "none">` |
| Monthly invoice folders | `<path>/<YYYY-MM>/` |

Invoice filename scheme: `YYYY-MM-DD - Vendor - Amount.pdf`

## Source cascade

Order in which receipt sources are searched (default shown — reorder if your setup differs):

1. Staging/inbox folder
2. Target month folder
3. Previous month folder
4. Email mailbox

## Payment sources

### Credit cards

| Card | Issuer | Statement source | FX fee | Notes |
|---|---|---|---|---|
| `<name>` | `<issuer>` | `<PDF download location>` | `<fee %>` | `<e.g. "skip cards not used for business">` |

Statement format notes (from a sample run of `pdftotext -layout`):
- `<column layout, which lines are headers/totals to ignore, FX column present?>`

### Bank accounts

| Account | Bank | Export format | Encoding | Delimiter |
|---|---|---|---|---|
| `<name>` | `<bank>` | CSV | `<latin-1/utf-8>` | `<; or ,>` |

## Email

- Business invoice mailbox: `<address>`
- Access method: `<IMAP / gmail CLI / MCP tool name>`
- Credentials location: `<path outside version control, e.g. ~/.config/bookkeeping/.env>`

## Outgoing invoices

- Invoicing tool: `<Lexoffice / SevDesk / FastBill / Stripe / none>`
- API key location: `<path outside version control>`
- PDF endpoint notes: `<see references/invoicing-apis.md>`

## Accountant requirements

- Credit-card statements: `<combined RECONCILED bundle OK? / individual>`
- Delivery: `<portal upload / email / shared folder>`
- Naming/folder conventions: `<anything specific>`

## Known patterns (grow this list over time)

- Recurring subscriptions: `<vendor — amount — billing day — invoice arrives via email only?>`
- Batch-charge merchants: `<Amazon, Apple, ...>`
- Vendors with email-only invoices: `<Google, AWS, ...>`
- Accepted no-receipt charges (excluded from open items): `<...>`
