# Email Search — the Last-Resort Source

Email is the most expensive source, so it runs only after the three filesystem sources come up empty — but for SaaS/cloud/subscription invoices it is often the ONLY source.

Use whatever email access the user configured (CONFIG.md): whatever mail tool is connected (an MCP server, a CLI, or raw IMAP). Prefer the configured tool — it usually handles auth and search syntax for you.

## What to search for

Per unmatched transaction, search (in order of specificity):
1. Invoice/order number, if the statement shows one
2. Merchant name (try variants — the statement descriptor often differs from the email sender: "AMZN Mktp" → search "amazon")
3. The amount, formatted the way the vendor's locale would ("92,00" and "92.00")

Restrict to a date window: purchase date minus ~6 weeks (subscriptions invoice early) to statement date.

## Raw IMAP notes

Plain IMAP `SEARCH` covers only subject/sender/date. Full-text body search and attachment filters need provider-specific extensions (e.g. Gmail's `X-GM-RAW` accepts Gmail search syntax like `"vendor" has:attachment filename:pdf`). Check the provider docs for the right search keys.

Downloading PDF attachments (Python):

```python
# fetch by UID, parse, walk MIME parts
msg = email.message_from_bytes(raw)
for part in msg.walk():
    if part.get_content_type() == "application/pdf":
        data = part.get_payload(decode=True)  # bytes → save as .pdf
```

Pitfalls:
- Subject/sender encodings: decode RFC 2047 headers properly or umlauts corrupt
- IMAP folder names are localized per provider/language — list folders first, don't assume "All Mail"
- Rate limits: pause between many fetches

## After download

Save the PDF into the staging folder with the standard naming scheme, then match it like any other receipt. Note in CONFIG.md which vendors turned out to be email-only — next month you can go straight to email for them.
