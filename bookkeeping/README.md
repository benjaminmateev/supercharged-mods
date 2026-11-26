# bookkeeping

One skill, `monthly-bookkeeping`, that prepares your monthly close (Monatsabschluss) for the Steuerberater.

It reads your card and bank statements, matches every transaction to a receipt (Beleg) in your folders or mailbox, and builds an accountant-ready folder: reconciled statement bundles, individual bank and customer invoices, a reconciliation report, and a list of open items that carries into next month.

It never pays, files, sends or deletes anything. Originals are copied, never moved.

You need:
- Card statement PDFs and/or bank CSV exports (any bank)
- A folder of receipts and invoices
- Optional: a connected mail tool, to find invoices that only arrive by email
- Optional: API access to your invoicing tool, for outgoing invoices

On first run the skill interviews you and writes your personal setup to a `CONFIG.md` in your bookkeeping folder. Credentials are never stored in it.
