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

## Start the website (Windows)

1. Download or copy the `crumble-journal` folder to the computer that will use it.
2. Install the current Node.js LTS release from [nodejs.org](https://nodejs.org/). This is a one-time requirement.
3. Double-click `start-crumb-journal.cmd` in the project folder.
4. On the first launch, the launcher opens `.env` in Notepad. Set a private `AUTH_SECRET`, `OWNER_EMAIL`, and `OWNER_PASSWORD`, then save and close the file.
5. Double-click `start-crumb-journal.cmd` again. The first full start installs the app and creates the local SQLite database; it may take a few minutes.
6. When the browser opens, visit [http://localhost:3000](http://localhost:3000) and sign in with the email and password from `.env`.

Keep the launcher window open while using the journal. Your data is stored locally in `prisma/dev.db`; back up that file periodically. To stop the website, close the launcher window.

## Start from a terminal

For macOS, Linux, or developers on Windows:

```bash
npm install
cp .env.example .env
# Set AUTH_SECRET, OWNER_EMAIL, and OWNER_PASSWORD in .env
npm run local
```

Then open [http://localhost:3000](http://localhost:3000). On Windows Command Prompt, use `copy .env.example .env` instead of `cp`.

## Local development

```bash
npm install
cp .env.example .env
npm run setup
npm run dev
```

`npm run db:seed` is optional and adds sample products, inventory items, and suppliers.

Run `npm test` and `npm run build` before deployment.

For browser testing, run `npx playwright install chromium` once, then `npm run test:e2e`. Playwright starts a separate local server on port 3100 and uses `prisma/e2e.db` with test-only credentials; its test records persist in that separate database between runs. The test covers creating a product, retail and wholesale sales, and customer account separation. Do not point the test configuration at a live database.

Run `npm run test:e2e:ui` to open Playwright's interactive UI, where you can watch, select, and rerun tests. Run `npm run test:e2e:headed` to see the tests run in a browser window without the interactive UI. Both use the same isolated test database and start their own server; port 3100 must be free.

## Business rules

Totals equal the sum of line totals minus the sale-level discount. Payment records may not exceed the document total; the remainder is the outstanding balance. Cancelling retains the journal record and writes an audit event. A cancelled record is excluded from reports. All create/cancel actions run in database transactions.

The initial entry UI intentionally prioritizes speed: it takes one item and one payment record. The data model and transactional services support multiple items and multiple payment records for API/server-action integrations; the next UI iteration can use RHF field arrays for fully dynamic rows.
