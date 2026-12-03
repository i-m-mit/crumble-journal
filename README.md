# Crumb Journal

Owner-only bakery sales and purchase-expense journal. It records commercial activity without attempting full inventory accounting.

## Included

- Retail and wholesale sales, products, customers, discounts, payments and outstanding amounts
- Supplier management and purchase-expense entries with acquired quantity, rate, and paid, partly paid, or unpaid status derived from payments
- Inventory acquisition summary with active-purchase quantity, last and average acquisition rates, and total acquisition cost; no stock on hand, deductions, or sales-to-inventory linkage
- Cancellation fields and immutable audit events created alongside journal writes
- Summary reports and authenticated CSV exports

## Deliberate exclusions

There are no GST calculations, stock balances, stock deductions, recipes, inventory consumption, or microservices.

## Start locally (Windows)

1. Install the current Node.js LTS release from [nodejs.org](https://nodejs.org/).
2. Double-click `start-crumb-journal.cmd`.
3. On first launch, it opens `.env`. Set `AUTH_SECRET`, `OWNER_EMAIL`, and `OWNER_PASSWORD`, save the file, and run the launcher again.
4. The launcher installs the app, creates the local SQLite database, and opens `http://localhost:3000`.

Keep the launcher window open while using the journal. Your data is stored locally in `prisma/dev.db`; back up that file periodically.

## Local development

```bash
npm install
cp .env.example .env
npm run setup
npm run dev
```

`npm run db:seed` is optional and adds sample products, inventory items, and suppliers.

Run `npm test` and `npm run build` before deployment.

## Business rules

Totals equal the sum of line totals minus the sale-level discount. Payment records may not exceed the document total; the remainder is the outstanding balance. Cancelling retains the journal record and writes an audit event. A cancelled record is excluded from reports. All create/cancel actions run in database transactions.

The initial entry UI intentionally prioritizes speed: it takes one item and one payment record. The data model and transactional services support multiple items and multiple payment records for API/server-action integrations; the next UI iteration can use RHF field arrays for fully dynamic rows.
