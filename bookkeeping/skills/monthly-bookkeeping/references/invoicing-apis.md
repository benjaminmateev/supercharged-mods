# Invoicing-Tool APIs — Exporting Customer Invoices

Goal: fetch all outgoing invoices for the target month as individual PDFs.

General workflow (applies to every tool):
1. List invoices filtered by date (`date_from`/`date_to` or equivalent)
2. Parse: invoice number, date, customer, amount
3. Download each PDF; some endpoints return XML/JSON unless you explicitly request PDF (`?format=pdf`, `Accept: application/pdf`, or a dedicated `/document` route)
4. Save individually as `<InvoiceNo> - <Customer> - <Amount>.pdf`

Credentials: read from the file CONFIG.md points to (outside any repo). Never echo keys into logs or output.

## Endpoint patterns (verify against current docs — APIs change)

| Tool | Auth | List | PDF |
|---|---|---|---|
| Lexoffice/Lexware | OAuth2 / API key header | `GET /v1/vouchers?voucherType=invoice&voucherDateFrom=...` | `GET /v1/invoices/{id}/document` (returns file id → download) |
| SevDesk | `Authorization: <token>` | `GET /api/v1/Invoice?invoiceDate[gte]=...` | `GET /api/v1/Invoice/{id}/getPdf` |
| FastBill | API key | `POST /api/1.0/api.php` (invoice.get) | `invoice.getpdf` |
| Stripe | Bearer key | `GET /v1/invoices?created[gte]=...` | each invoice has `invoice_pdf` URL |
| Easybill | API key | `GET /rest/v1/documents?type=INVOICE` | `GET /rest/v1/documents/{id}/pdf` |

If the user's tool isn't listed, or an endpoint 404s, check the tool's current API docs before improvising — then record the working endpoints in CONFIG.md.

No API available? Fall back to the tool's CSV/ZIP export feature or (with the user's OK) browser automation of the export page.
