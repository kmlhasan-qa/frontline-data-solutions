import { expect, test, type Page } from '@playwright/test';

const USERNAME = process.env.SHOP_USERNAME ?? 'standard_user';
const PASSWORD = process.env.SHOP_PASSWORD ?? 'secret_sauce';

async function login(page: Page) {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill(USERNAME);
  await page.locator('[data-test="password"]').fill(PASSWORD);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/.*inventory/);
}

test.describe('Online shop core journeys (standard_user)', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('logs in and sees product inventory', async ({ page }) => {
    await expect(page.locator('.title')).toHaveText('Products');
    await expect(page.locator('.inventory_item')).toHaveCount(6);
  });

  test('adds and removes a product from the cart', async ({ page }) => {
    const productName = 'Sauce Labs Backpack';

    await page
      .locator('.inventory_item')
      .filter({ hasText: productName })
      .locator('button')
      .click();

    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    await page.locator('.shopping_cart_link').click();
    await expect(page.locator('.inventory_item_name')).toContainText(productName);

    await page.locator('button:has-text("Remove")').click();
    await expect(page.locator('.cart_item')).toHaveCount(0);
  });

  test('completes checkout successfully', async ({ page }) => {
    await page
      .locator('.inventory_item')
      .first()
      .locator('button')
      .click();

    await page.locator('.shopping_cart_link').click();
    await page.locator('[data-test="checkout"]').click();

    await page.locator('[data-test="firstName"]').fill('QA');
    await page.locator('[data-test="lastName"]').fill('Automation');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();

    await expect(page.locator('.summary_info')).toBeVisible();
    await page.locator('[data-test="finish"]').click();

    await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
  });
});
