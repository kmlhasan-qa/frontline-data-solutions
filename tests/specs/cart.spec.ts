import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { login } from '../../helpers/auth.helper';

/**
 * Cart-related functional scenarios:
 * - Add/remove item
 * - Continue shopping navigation
 */
test.describe('TC-005 Cart Journeys', () => {
  test.beforeEach(async ({ page }) => {
    // Login before every cart test
    await login(page);
  });

  test('user can add and remove product from cart', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const productName = 'Sauce Labs Backpack';

    // Step 1: Add product from inventory page
    await test.step('Add product to cart', async () => {
      await inventory.addProduct(productName);
      await inventory.expectCartCount('1');
    });

    // Step 2: Verify product appears in cart
    await test.step('Open cart and verify selected product', async () => {
      await inventory.openCart();
      await cart.expectProduct(productName);
    });

    // Step 3: Remove product from cart
    await test.step('Remove product from cart', async () => {
      await cart.removeProduct();
      await cart.expectEmpty();
    });

    // Step 4: Confirm cart badge is cleared
    await test.step('Verify cart badge is cleared', async () => {
      await inventory.expectCartEmpty();
    });
  });

  test('user can continue shopping from cart', async ({ page }) => {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);
    const productName = 'Sauce Labs Backpack';

    // Step 1: Add item into cart
    await test.step('Add product to cart', async () => {
      await inventory.addProduct(productName);
      await inventory.expectCartCount('1');
    });

    // Step 2: Open cart and verify item
    await test.step('Open cart and verify product', async () => {
      await inventory.openCart();
      await cart.expectProduct(productName);
    });

    // Step 3: Return to inventory using Continue Shopping
    await test.step('Click continue shopping', async () => {
      await cart.continueShopping();
    });

    // Step 4: Validate user returns to inventory page
    await test.step('Verify user redirected to inventory page', async () => {
      await expect(page).toHaveURL(/inventory/);
    });

    // Step 5: Cart item should still persist
    await test.step('Verify cart item remains', async () => {
      await inventory.expectCartCount('1');
    });
  });
});

/**
 * Security / session validation scenarios
 */
test.describe('TC-006 Cart Security', () => {
  test('user should be blocked from accessing cart with invalid session', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    // Login with valid session first
    await login(page);

    // Step 1: Invalidate session manually
    await test.step('Invalidate user session', async () => {
      await context.clearCookies();

      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
    });

    // Step 2: Try direct access to cart page
    await test.step('Attempt direct access to cart page', async () => {
      await page.goto('https://www.saucedemo.com/cart.html');
    });

    // Step 3: User should be redirected to login page
    await test.step('Verify access is blocked and redirected to login', async () => {
      await expect(
        page.locator('[data-test="login-button"]')
      ).toBeVisible();
    });

    await context.close();
  });
});