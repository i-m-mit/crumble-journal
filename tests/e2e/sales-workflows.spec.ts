import { expect, test, type Page } from '@playwright/test';

const unique = Date.now().toString();
const productName = `E2E Product ${unique}`;
const retailCustomer = `E2E Retail ${unique}`;
const wholesaleStore = `E2E Store ${unique}`;

async function signIn(page: Page) {
  await page.goto('/login');
  await page.getByPlaceholder('Email').fill('e2e@example.com');
  await page.getByPlaceholder('Password').fill('e2e-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/$/);
}

async function addCustomerFromSale(page: Page, name: string) {
  await page.getByRole('button', { name: /Add (store\/customer|customer)/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox').fill(name);
  await dialog.getByRole('button', { name: 'Add and select' }).click();
  await expect(dialog).toBeHidden();
}

async function addProductToCart(page: Page) {
  await page.getByPlaceholder('Search products or categories').fill(productName);
  await page.getByRole('button', { name: new RegExp(productName) }).first().click();
  await expect(page.getByText('Your cart')).toBeVisible();
}

test('records retail and wholesale sales in separate customer groups', async ({ page }) => {
  await signIn(page);

  await page.goto('/products');
  const productForm = page.locator('form').filter({ has: page.getByRole('button', { name: 'Save product' }) });
  await productForm.locator('input[name="name"]').fill(productName);
  await productForm.locator('input[name="retailPrice"]').fill('12.50');
  await productForm.locator('input[name="wholesalePrice"]').fill('10.25');
  await productForm.getByRole('button', { name: 'Save product' }).click();
  await expect(page.locator(`input[name="name"][value="${productName}"]`)).toBeVisible();

  await page.goto('/sales/new');
  await addCustomerFromSale(page, retailCustomer);
  await expect(page.locator('select[name="customerId"]')).toHaveValue(/.+/);
  await addProductToCart(page);
  await page.getByRole('button', { name: 'Record sale' }).click();
  await expect(page).toHaveURL(/\/sales$/);

  await page.goto('/sales/new');
  await page.locator('select[name="type"]').selectOption('WHOLESALE');
  await expect(page.getByText('Store / customer')).toBeVisible();
  await addCustomerFromSale(page, wholesaleStore);
  await addProductToCart(page);
  await page.getByRole('button', { name: 'Record sale' }).click();
  await expect(page).toHaveURL(/\/sales$/);

  await page.goto('/customers?type=RETAIL_CUSTOMER');
  await expect(page.locator(`input[name="name"][value="${retailCustomer}"]`)).toBeVisible();
  await expect(page.locator(`input[name="name"][value="${wholesaleStore}"]`)).toHaveCount(0);

  await page.goto('/customers?type=WHOLESALE_STORE');
  const storeForm = page.locator('form').filter({ has: page.locator(`input[name="name"][value="${wholesaleStore}"]`) });
  await expect(storeForm).toBeVisible();
  await expect(page.locator(`input[name="name"][value="${retailCustomer}"]`)).toHaveCount(0);
  await storeForm.getByRole('link', { name: 'View store account' }).click();
  await expect(page.getByText('Wholesale account activity')).toBeVisible();
});

test('records an invoice with multiple inventory items', async ({ page }) => {
  const suffix = `${Date.now()}`;
  const supplier = `E2E Supplier ${suffix}`;
  const first = `E2E Flour ${suffix}`;
  const second = `E2E Butter ${suffix}`;
  await signIn(page);
  await page.goto('/suppliers');
  await page.getByPlaceholder('e.g. Sunrise Mills').fill(supplier);
  await page.getByRole('button', { name: 'Save supplier' }).click();
  await expect(page.locator(`input[name="name"][value="${supplier}"]`)).toBeVisible();
  await page.goto('/inventory');
  for (const name of [first, second]) {
    await page.getByPlaceholder('e.g. All-purpose flour').fill(name);
    await page.getByRole('button', { name: 'Save item' }).click();
    await expect(page.getByRole('cell', { name: new RegExp(name) })).toBeVisible();
  }
  await page.goto('/purchases/new');
  await page.locator('select[name="supplierId"]').selectOption({ label: supplier });
  await page.getByLabel('Inventory item').first().selectOption({ label: `${first} (unit)` });
  await page.getByLabel('Quantity acquired').first().fill('2');
  await page.getByLabel('Acquisition rate per unit').first().fill('10.25');
  await page.getByRole('button', { name: 'Add another item' }).click();
  await page.getByLabel('Inventory item').nth(1).selectOption({ label: `${second} (unit)` });
  await page.getByLabel('Quantity acquired').nth(1).fill('3');
  await page.getByLabel('Acquisition rate per unit').nth(1).fill('5.50');
  await expect(page.getByText('₹37.00').first()).toBeVisible();
  await page.getByRole('button', { name: 'Record inventory expense' }).click();
  await expect(page).toHaveURL(/\/purchases$/);
  const row = page.getByRole('row').filter({ hasText: supplier });
  await expect(row).toContainText('37.00');
  await row.getByRole('link').click();
  await expect(page.getByRole('cell', { name: first })).toBeVisible();
  await expect(page.getByRole('cell', { name: second })).toBeVisible();
});
