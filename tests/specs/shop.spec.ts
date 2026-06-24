import { test, expect } from '@playwright/test';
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

    await expect(page.locator('.complete-header'))
      .toHaveText('Thank you for your order!');
  });

  test('product sorting filters work correctly', async ({ page }) => {
    const inventory = new InventoryPage(page);

    const getProductNames = async () => {
      return await page.locator('.inventory_item_name').allTextContents();
    };

    const getProductPrices = async () => {
      const prices = await page.locator('.inventory_item_price').allTextContents();
      return prices.map(p => parseFloat(p.replace('$', '')));
    };

    // Name A → Z
    await page.selectOption('.product_sort_container', 'az');
    let names = await getProductNames();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));

    // Name Z → A
    await page.selectOption('.product_sort_container', 'za');
    names = await getProductNames();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));

    // Price low → high
    await page.selectOption('.product_sort_container', 'lohi');
    let prices = await getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));

    // Price high → low
    await page.selectOption('.product_sort_container', 'hilo');
    prices = await getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('should block access when session is invalid', async ({ browser }) => {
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

    await page.goto('https://www.saucedemo.com/cart.html');
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();

    await context.close();
  });
});