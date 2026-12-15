import { expect, test, type Page } from '@playwright/test';
import { PrismaClient } from '@prisma/client';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

// Test fixtures always use Playwright's dedicated database, never DATABASE_URL.
const db = new PrismaClient({ datasources: { db: { url: `file:${path.resolve('prisma/e2e.db')}` } } });
test.afterAll(async () => { await db.$disconnect(); });

async function login(page: Page) {
  await page.goto('/login');
  await page.getByPlaceholder('Email').fill('e2e@example.com');
  await page.getByPlaceholder('Password').fill('e2e-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/$/);
}

test('authentication rejects incorrect credentials and protects journal pages', async ({ page }) => {
  await page.goto('/sales');
  await expect(page).toHaveURL(/\/login/);
  await page.getByPlaceholder('Email').fill('e2e@example.com');
  await page.getByPlaceholder('Password').fill('incorrect');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('That email or password wasn’t recognised.')).toBeVisible();
});

test('custom category and product search work in the sale catalogue', async ({ page }) => {
  const token = randomUUID();
  const category = `Category ${token}`;
  const product = `Pastry ${token}`;
  await login(page);
  await page.goto('/products');
  await page.getByPlaceholder('e.g. Seasonal specials').fill(category);
  await page.getByRole('button', { name: 'Add type' }).click();
  await expect(page.locator('span').getByText(category, { exact: true })).toBeVisible();
  const form = page.locator('form').filter({ has: page.getByRole('button', { name: 'Save product' }) });
  await form.locator('[name="name"]').fill(product);
  await form.locator('[name="productTypeId"]').selectOption({ label: category });
  await form.locator('[name="retailPrice"]').fill('12.50');
  await form.getByRole('button', { name: 'Save product' }).click();
  await page.goto('/sales/new');
  await page.getByPlaceholder('Search products or categories').fill(product);
  await expect(page.getByRole('button', { name: new RegExp(product) })).toBeVisible();
  await page.getByRole('button', { name: new RegExp(category) }).first().click();
  await expect(page.getByRole('heading', { name: category })).toBeVisible();
  await page.getByPlaceholder('Search products or categories').fill(`missing-${token}`);
  await expect(page.getByText('No matching products')).toBeVisible();
});

test('wholesale sale requires a store and switching types separates the lists', async ({ page }) => {
  const token = randomUUID();
  const retail = await db.customer.create({ data: { name: `Retail ${token}`, customerType: 'RETAIL_CUSTOMER' } });
  const store = await db.customer.create({ data: { name: `Store ${token}`, customerType: 'WHOLESALE_STORE' } });
  await login(page);
  await page.goto('/sales/new');
  const customer = page.locator('select[name="customerId"]');
  await expect(customer.locator('option', { hasText: retail.name })).toHaveCount(1);
  await expect(customer.locator('option', { hasText: store.name })).toHaveCount(0);
  await customer.selectOption(retail.id);
  await page.locator('select[name="type"]').selectOption('WHOLESALE');
  await expect(customer).toHaveValue('');
  await expect(customer).toHaveAttribute('required', '');
  await expect(customer.locator('option', { hasText: retail.name })).toHaveCount(0);
  await expect(customer.locator('option', { hasText: store.name })).toHaveCount(1);
});

test('sales search, type and date filters combine and can be cleared', async ({ page }) => {
  const token = randomUUID();
  const customer = await db.customer.create({ data: { name: `Filter ${token}` } });
  const last = await db.sale.aggregate({ _max: { number: true } });
  await db.sale.create({ data: { number: (last._max.number || 0) + 1, type: 'RETAIL', customerId: customer.id, date: new Date('2025-05-12T00:00:00Z'), subtotal: 40, total: 40 } });
  await login(page);
  await page.goto('/sales');
  await page.getByPlaceholder('Number, customer, or notes').fill(customer.name);
  await page.locator('select[name="type"]').selectOption('RETAIL');
  await page.locator('input[name="from"]').fill('2025-05-12');
  await page.locator('input[name="to"]').fill('2025-05-12');
  await page.getByRole('button', { name: 'Filter dates' }).click();
  await expect(page.getByRole('row').filter({ hasText: customer.name })).toBeVisible();
  await page.locator('select[name="type"]').selectOption('WHOLESALE');
  await page.getByRole('button', { name: 'Filter dates' }).click();
  await expect(page.getByText('No matching sales')).toBeVisible();
  await page.getByRole('link', { name: 'Clear' }).click();
  await expect(page.locator('input[name="q"]')).toHaveValue('');
  await expect(page.locator('select[name="type"]')).toHaveValue('');
});

test('partial payment updates a wholesale account and cancellation removes its balance', async ({ page }) => {
  const token = randomUUID();
  const store = await db.customer.create({ data: { name: `Ledger ${token}`, customerType: 'WHOLESALE_STORE' } });
  const last = await db.sale.aggregate({ _max: { number: true } });
  const sale = await db.sale.create({ data: { number: (last._max.number || 0) + 1, type: 'WHOLESALE', customerId: store.id, subtotal: 100, total: 100 } });
  await login(page);
  await page.goto(`/sales/${sale.id}`);
  await page.getByLabel('Amount received').fill('40.50');
  await page.getByPlaceholder('Receipt or transaction number').fill(token);
  await page.getByRole('button', { name: 'Record payment' }).click();
  await expect(page.getByText(`CASH · ${token}`)).toBeVisible();
  await page.goto(`/customers/${store.id}`);
  await expect(page.getByText('₹59.50').first()).toBeVisible();
  await page.goto(`/sales/${sale.id}`);
  await page.getByRole('button', { name: 'Cancel record' }).click();
  await page.getByPlaceholder('Why is this being cancelled?').fill('Test cancellation');
  await page.getByRole('button', { name: 'Confirm cancellation' }).click();
  await expect(page).toHaveURL(/\/sales$/);
  await page.goto(`/customers/${store.id}`);
  await expect(page.getByText('₹0.00').first()).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Cancelled' })).toBeVisible();
});

test('purchase cancellation removes its acquisition from inventory summary', async ({ page }) => {
  const token = randomUUID();
  const supplier = await db.supplier.create({ data: { name: `Supplier ${token}` } });
  const item = await db.inventoryItem.create({ data: { name: `Ingredient ${token}`, unit: 'kg' } });
  const last = await db.purchase.aggregate({ _max: { number: true } });
  const purchase = await db.purchase.create({ data: { number: (last._max.number || 0) + 1, supplierId: supplier.id, total: 25, items: { create: { inventoryItemId: item.id, description: item.name, quantity: 2, unitPrice: 12.5, lineTotal: 25 } } } });
  await login(page);
  await page.goto(`/inventory?q=${encodeURIComponent(item.name)}`);
  await expect(page.getByRole('row').filter({ hasText: item.name })).toContainText('₹25.00');
  await page.goto(`/purchases/${purchase.id}`);
  await page.getByRole('button', { name: 'Cancel record' }).click();
  await page.getByPlaceholder('Why is this being cancelled?').fill('Test cancellation');
  await page.getByRole('button', { name: 'Confirm cancellation' }).click();
  await expect(page).toHaveURL(/\/purchases$/);
  await page.goto(`/inventory?q=${encodeURIComponent(item.name)}`);
  await expect(page.getByRole('row').filter({ hasText: item.name })).not.toContainText('₹25.00');
});
