import { test } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { login } from '../../helpers/auth.helper';

test.describe('Online shop core journeys', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('inventory loads correctly', async ({ page }) => {
    const inventory = new InventoryPage(page);

    await inventory.expectLoaded();
  });

  test('add and remove product from cart updates counter', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const productName = 'Sauce Labs Backpack';

    await inventory.addProduct(productName);
    await inventory.expectCartCount('1');

    await inventory.openCart();
    await cart.expectProduct(productName);

    await cart.removeProduct();
    await cart.expectEmpty();

    await inventory.expectCartEmpty();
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