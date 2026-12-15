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
  await expect(page.locator('input[name="name"]').filter({ visible: true }).last()).toHaveValue(productName);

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
  await expect(page.locator('input[name="name"]').filter({ visible: true }).last()).toHaveValue(retailCustomer);
  await expect(page.getByText(wholesaleStore)).toHaveCount(0);

  await page.goto('/customers?type=WHOLESALE_STORE');
  await expect(page.locator('input[name="name"]').filter({ visible: true }).last()).toHaveValue(wholesaleStore);
  await expect(page.getByText(retailCustomer)).toHaveCount(0);
  await page.getByRole('link', { name: 'View store account' }).click();
  await expect(page.getByText('Wholesale account activity')).toBeVisible();
});
