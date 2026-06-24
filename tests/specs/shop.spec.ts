import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';

const USERNAME = process.env.SHOP_USERNAME ?? 'standard_user';
const PASSWORD = process.env.SHOP_PASSWORD ?? 'secret_sauce';

test.describe('Online shop core journeys', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(USERNAME, PASSWORD);
  });

  test('inventory loads correctly', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.expectLoaded();
  });

  test('add and remove product from cart', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);

    const productName = 'Sauce Labs Backpack';

    await inventory.addProduct(productName);
    await inventory.expectCartCount('1');

    await inventory.openCart();
    await cart.expectProduct(productName);

    await cart.removeProduct();
    await cart.expectEmpty();
  });

  test('checkout flow', async ({ page }) => {
    const inventory = new InventoryPage(page);

    await inventory.addFirstProduct();
    await inventory.openCart();

    await page.locator('[data-test="checkout"]').click();

    await page.locator('[data-test="firstName"]').fill('QA');
    await page.locator('[data-test="lastName"]').fill('Automation');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();

    await page.locator('[data-test="finish"]').click();

    await test.expect(
      page.locator('.complete-header')
    ).toHaveText('Thank you for your order!');
  });
});