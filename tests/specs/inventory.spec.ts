import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { login } from '../../helpers/auth.helper';

test.describe('Inventory journeys', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('inventory loads correctly', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.expectLoaded();
  });

  test('product sorting filters work correctly', async ({ page }) => {
    const getProductNames = async () => {
      return await page.locator('.inventory_item_name').allTextContents();
    };

    const getProductPrices = async () => {
      const prices = await page.locator('.inventory_item_price').allTextContents();
      return prices.map(p => parseFloat(p.replace('$', '')));
    };

    await page.selectOption('.product_sort_container', 'az');
    let names = await getProductNames();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));

    await page.selectOption('.product_sort_container', 'za');
    names = await getProductNames();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));

    await page.selectOption('.product_sort_container', 'lohi');
    let prices = await getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));

    await page.selectOption('.product_sort_container', 'hilo');
    prices = await getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('should block inventory access when session is invalid', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await login(page);

    await context.clearCookies();
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await page.goto('https://www.saucedemo.com/inventory.html');
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();

    await context.close();
  });
});