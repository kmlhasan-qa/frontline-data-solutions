import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { login } from '../../helpers/auth.helper';

/**
 * Inventory functional scenarios:
 * - Inventory page load validation
 * - Product sorting validation
 */
test.describe('TC-003 Inventory Journeys', () => {
  test.beforeEach(async ({ page }) => {
    // Login before every inventory-related test
    await login(page);
  });

  test('inventory page loads correctly', async ({ page }) => {
    const inventory = new InventoryPage(page);

    await test.step('Verify inventory page loads successfully', async () => {
      await inventory.expectLoaded();
    });
  });

  test('product sorting filters work correctly', async ({ page }) => {
    /**
     * Helper: Fetch all displayed product names
     */
    const getProductNames = async () => {
      return await page
        .locator('.inventory_item_name')
        .allTextContents();
    };

    /**
     * Helper: Fetch all displayed product prices
     */
    const getProductPrices = async () => {
      const prices = await page
        .locator('.inventory_item_price')
        .allTextContents();

      return prices.map(price =>
        parseFloat(price.replace('$', ''))
      );
    };

    // Step 1: Sort product name A → Z
    await test.step('Validate sorting by Name (A to Z)', async () => {
      await page.selectOption('.product_sort_container', 'az');

      const names = await getProductNames();

      expect(names).toEqual(
        [...names].sort((a, b) => a.localeCompare(b))
      );
    });

    // Step 2: Sort product name Z → A
    await test.step('Validate sorting by Name (Z to A)', async () => {
      await page.selectOption('.product_sort_container', 'za');

      const names = await getProductNames();

      expect(names).toEqual(
        [...names].sort((a, b) => b.localeCompare(a))
      );
    });

    // Step 3: Sort price Low → High
    await test.step('Validate sorting by Price (Low to High)', async () => {
      await page.selectOption('.product_sort_container', 'lohi');

      const prices = await getProductPrices();

      expect(prices).toEqual(
        [...prices].sort((a, b) => a - b)
      );
    });

    // Step 4: Sort price High → Low
    await test.step('Validate sorting by Price (High to Low)', async () => {
      await page.selectOption('.product_sort_container', 'hilo');

      const prices = await getProductPrices();

      expect(prices).toEqual(
        [...prices].sort((a, b) => b - a)
      );
    });
  });
});

/**
 * Security scenario:
 * Ensure inventory page cannot be accessed with invalid session.
 */
test.describe('TC-004 Inventory Security', () => {
  test('user should be blocked from accessing inventory with invalid session', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    // Login with valid session first
    await login(page);

    // Step 1: Invalidate session manually
    await test.step('Invalidate session', async () => {
      await context.clearCookies();

      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
    });

    // Step 2: Try direct access to inventory page
    await test.step('Attempt direct access to inventory page', async () => {
      await page.goto('https://www.saucedemo.com/inventory.html');
    });

    // Step 3: Verify access is blocked
    await test.step('Verify user redirected to login page', async () => {
      await expect(
        page.locator('[data-test="login-button"]')
      ).toBeVisible();
    });

    await context.close();
  });
});