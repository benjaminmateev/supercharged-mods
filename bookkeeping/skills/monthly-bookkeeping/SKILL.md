---
name: monthly-bookkeeping
description: Automate monthly bookkeeping document preparation — find, rename, sort, and match bills, invoices, and receipts against credit-card statements and bank exports, then build an accountant-ready folder. Use this skill whenever the user wants to close the books for a month, prepare documents for their accountant/Steuerberater, match receipts to credit-card or bank transactions, hunt down missing invoices (in folders or email), rename/organize invoice PDFs, or asks anything like "do my bookkeeping", "Monatsabschluss", "Belege sortieren", "prepare May for my tax advisor", or "which receipts am I missing?". Also trigger when the user drops a credit-card statement PDF or bank CSV and wants receipts attached or reconciled.
---

# Monthly Bookkeeping

Turn a month of scattered invoices, statements, and email attachments into one accountant-ready folder.

**Core idea:** Bookkeeping prep is a reconciliation problem, not a filing problem. Every euro that left an account needs a document; every document needs a home. So the skill works ledger-first: normalize ALL payment sources into one transaction ledger, resolve each ledger row to a document with an explicit confidence level, then assemble the accountant deliverables from the ledger. Rigid scripts fail on the exceptions (currency conversions, batch charges, subscriptions billing weeks late) — you reason case-by-case within clear procedures, and you record every decision so it can be audited.

The skill only reads, copies and reports. It never pays, files, sends or deletes anything on the user's behalf.

## First run: setup interview

Check for a personal config `CONFIG.md` in the user's bookkeeping folder (ask where it lives if unclear; keep it outside the plugin directory, which is overwritten on updates). If it doesn't exist (or is still the untouched template), run a short setup interview before doing any work. Copy this skill's `CONFIG.template.md` to `CONFIG.md` and fill it in from the user's answers:

1. **Entities** — One company or several? Each entity gets its own config section and its own output folder. Charges from another entity's card never mix.
2. **Folders** — Where do NEW invoice PDFs land first (inbox/staging folder)? Where are monthly invoice folders? What naming scheme for renamed invoices (default: `YYYY-MM-DD - Vendor - Amount.pdf`)?
3. **Payment sources** — Which credit cards (issuer, statement format, business vs. private cards on the same account)? Which bank accounts (CSV export format)?
4. **Email** — Which mailbox receives business invoices? How to access it (a connected mail tool or MCP, a CLI, or IMAP; where credentials live)?
5. **Outgoing invoices** — Which invoicing tool (Lexware Office, SevDesk, FastBill, Stripe, …)? Where is the API key stored? (Never store credentials in CONFIG.md itself — store a *pointer* to a file outside version control.)
6. **Accountant requirements** — Combined vs. individual PDFs, folder structure, naming conventions, delivery format.
7. **Known patterns** — Recurring subscriptions, the foreign-currency fee of each card (often 1–2%), vendors that send invoices only by email, batch-charge merchants (Amazon, Apple), accepted no-receipt charges.

The more precise the config, the fewer mistakes. Update CONFIG.md whenever the user corrects you — treat corrections as config, not one-off fixes.

## The monthly run

Given a target month (and entity, if there are several), produce a new output folder (never modify originals — copy, don't move):

```
Bookkeeping_YYYY-MM/
├── ledger.csv                                        (the reconciliation ledger — audit trail)
├── YYYY-MM-DD - <Card> - <Amount> - RECONCILED.pdf   (one statement bundle per credit card)
├── Bank invoices/          (one PDF per bank transaction)
├── Customer invoices/      (one PDF per outgoing invoice)
├── RECONCILIATION.md       (human-readable report: matched, open, carried forward)
└── OPEN_ITEMS.json         (unresolved items, carried into next month's run)
```

**Hard rules (from real accountants):**
- Credit-card statements → ONE reconciled statement bundle each: the original statement followed by every receipt, in statement order.
- Bank invoices and customer invoices → INDIVIDUAL files, never merged. Accountants assign them to different ledgers/cost centers; merging makes that impossible.
- Never delete or modify original files.
- Every ledger row ends in an explicit state — never silently dropped. An open item with a reason is fine; a silently missing or wrongly matched receipt is not.

### Stage 1 — Ingest & normalize into the ledger

Build ONE transaction ledger covering all payment sources for the month:

1. **Credit-card statements**: extract text with `pdftotext -layout statement.pdf -` (the `-layout` flag preserves table columns). Per-issuer format specifics: `references/statement-parsing.md`. If the account has multiple cards, keep only the business card(s) named in CONFIG.md.
2. **Bank CSVs**: German-format gotchas — often Latin-1/ISO-8859-1 (not UTF-8), semicolon-delimited, `1.000,00` number format. Detect encoding first. Details: `references/statement-parsing.md`.
3. **Normalize** every transaction into a ledger row: `entity, source, booking_date, purchase_date, merchant, amount, currency, fx_amount, status, confidence, document, notes`.
4. **Classify** each row before searching: `needs_receipt` (default), `no_receipt_expected` (refunds/credits, the card's own fees, interest, internal transfers — these are excluded from receipt hunting AND from the missing list), or `carry_forward_check` (see Stage 2).
5. **Load last month's `OPEN_ITEMS.json`** if it exists and append those rows — unresolved items get a fresh chance every month (late-arriving invoices are the norm, not the exception).

### Stage 2 — Resolve each ledger row to a document

For every `needs_receipt` row, walk the **source cascade** defined in CONFIG.md (default order — highest yield first, most expensive last):

1. **Staging/inbox folder** (freshly arrived invoices may not be filed into month folders yet)
2. **Target month folder**
3. **Previous month folder** (charges often post weeks after the invoice date, especially for some card issuers and subscriptions)
4. **Email mailbox** (expensive fallback — but the ONLY source for many SaaS/cloud invoices). See `references/email-search.md`.

Search both filenames and PDF full text (`pdftotext file.pdf - | grep -i ...`). Search deterministically and exhaustively, not opportunistically.

**Match by reasoning**, and record a confidence level on the ledger row:
- `exact` — amount + merchant + date all line up
- `derived` — required arithmetic or fuzzy logic: FX conversion + card fee, batch charge summed from multiple invoices, fuzzy merchant name ("AMZN Mktp DE" = Amazon Marketplace). State the derivation in `notes`.
- `open` — no confident match. NEVER attach a receipt below confident. Ambiguity goes to the user, not into the folder.

Currency conversions, batch charges, subscriptions, and same-amount collisions have specific rules — read `references/matching-rules.md` before matching.

**Duplicate guard:** a receipt document may resolve at most ONE ledger row per month (exception: documented batch charges). If two rows claim the same document, both drop to `open` with a note.

### Stage 3 — Assemble deliverables from the ledger

Only after the ledger is fully resolved:

1. **Statement bundles** (credit cards): with PyMuPDF, open the original statement fresh, `insert_pdf()` each matched receipt in statement order, `save()` (not `save_incremental()` — it fails on PDFs touched by other libraries). Name: `YYYY-MM-DD - <Card> - <Amount> - RECONCILED.pdf` using the *statement* date. Sanity check: bundle page count = statement pages + sum of receipt pages.
2. **Bank receipts**: copy each matched document as an **individual** file into `Bank invoices/` — no merging.
3. **Customer invoices**: fetch the month's outgoing invoices from the invoicing tool's API (`date_from`/`date_to`), download each PDF into `Customer invoices/` named `<InvoiceNo> - <Customer> - <Amount>.pdf`. Endpoint patterns per tool: `references/invoicing-apis.md`. Credentials come from the location pointed to in CONFIG.md, never hard-coded.

### Stage 4 — Report & carry forward

1. Write `ledger.csv` — the full audit trail, one row per transaction with status, confidence, and document path.
2. Write `RECONCILIATION.md` — per payment source: transaction count, matched count, and a table of open items with the reason (cascade exhausted / likely no PDF exists / needs user input / candidates found but ambiguous). Include items resolved from last month's carry-forward — that's the system working.
3. Write `OPEN_ITEMS.json` — every `open` row, so next month's run retries them automatically.
4. Give the user a short summary and the list of open items. Realistic expectation: some small charges never have a findable receipt — record them as accepted patterns in CONFIG.md so they stop appearing as open items.

## Verification checklist (before declaring the month done)

- [ ] Every ledger row has a terminal status: matched (with document), no_receipt_expected, or open (with reason)
- [ ] Statement bundle page count = statement pages + sum of receipt pages
- [ ] No document resolves more than one ledger row (unless a documented batch charge)
- [ ] Bank & customer invoices are individual files (no accidental merges)
- [ ] Original folders untouched (spot-check a few source files still exist)
- [ ] `OPEN_ITEMS.json` written; last month's open items were retried
- [ ] Filenames follow the configured scheme and sort chronologically

## References

- `references/statement-parsing.md` — per-issuer statement formats, bank CSV parsing
- `references/matching-rules.md` — currency conversion, batch charges, subscriptions, same-amount collisions
- `references/email-search.md` — IMAP full-text search, attachment download, provider quirks
- `references/invoicing-apis.md` — Lexware Office, SevDesk, FastBill, Stripe endpoint patterns
- `CONFIG.template.md` — the setup template filled during the first-run interview
