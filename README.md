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

## Start with Docker

1. Copy `.env.example` to `.env` and set a secure `AUTH_SECRET` plus owner credentials.
2. Run `docker compose up --build`.
3. Open `http://localhost:3000` and sign in with `OWNER_EMAIL` / `OWNER_PASSWORD`.

## Local development

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name initial
npm run db:seed
npm run dev
```

Run `npm test` and `npm run build` before deployment.

## Business rules

Totals equal the sum of line totals minus the sale-level discount. Payment records may not exceed the document total; the remainder is the outstanding balance. Cancelling retains the journal record and writes an audit event. A cancelled record is excluded from reports. All create/cancel actions run in database transactions.

The initial entry UI intentionally prioritizes speed: it takes one item and one payment record. The data model and transactional services support multiple items and multiple payment records for API/server-action integrations; the next UI iteration can use RHF field arrays for fully dynamic rows.
