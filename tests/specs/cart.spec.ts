import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { login } from '../../helpers/auth.helper';

test.describe('Cart Journeys', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('add and remove product from cart updates counter', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const productName = 'Sauce Labs Backpack';

    await test.step('Add product to cart', async () => {
      await inventory.addProduct(productName);
      await inventory.expectCartCount('1');
    });

    await test.step('Open cart and validate product', async () => {
      await inventory.openCart();
      await cart.expectProduct(productName);
    });

    await test.step('Remove product from cart', async () => {
      await cart.removeProduct();
      await cart.expectEmpty();
    });

    await test.step('Validate cart is empty', async () => {
      await inventory.expectCartEmpty();
    });
  });

  test('continue shopping from cart should return to inventory', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const productName = 'Sauce Labs Backpack';

    await test.step('Add product to cart', async () => {
      await inventory.addProduct(productName);
      await inventory.expectCartCount('1');
    });

    await test.step('Open cart', async () => {
      await inventory.openCart();
      await cart.expectProduct(productName);
    });

    await test.step('Click continue shopping', async () => {
      await cart.continueShopping();
    });

    await test.step('Validate redirected to inventory page', async () => {
      await expect(page).toHaveURL(/inventory/);
    });

    await test.step('Validate cart item still remains', async () => {
      await inventory.expectCartCount('1');
    });
  });
});

test.describe('Cart Security', () => {
  test('should block cart access when session is invalid', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await login(page);

    await test.step('Invalidate session', async () => {
      await context.clearCookies();

      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
    });

    await test.step('Attempt direct cart access', async () => {
      await page.goto('https://www.saucedemo.com/cart.html');
    });

    await test.step('Validate user redirected to login', async () => {
      await expect(
        page.locator('[data-test="login-button"]')
      ).toBeVisible();
    });

    await context.close();
  });
});