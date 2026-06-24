import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { login } from '../../helpers/auth.helper';

test.describe('Session Isolation', () => {
  test('cart should not persist across different users', async ({ page }) => {
    const inventory = new InventoryPage(page);

    await test.step('Login as standard_user', async () => {
      await login(page, {
        username: 'standard_user',
        password: 'secret_sauce'
      });
    });

    await test.step('Add product to cart', async () => {
      await inventory.addFirstProduct();
      await inventory.expectCartCount('1');
    });

    await test.step('Logout from standard_user', async () => {
      await page.locator('#react-burger-menu-btn').click();
      await page.locator('#logout_sidebar_link').click();

      await expect(
        page.locator('[data-test="login-button"]')
      ).toBeVisible();
    });

    await test.step('Login as problem_user', async () => {
      await login(page, {
        username: 'problem_user',
        password: 'secret_sauce'
      });
    });

    await test.step('Validate cart is empty for second user', async () => {
      await expect(
        page.locator('.shopping_cart_badge')
      ).toHaveCount(0);
    });
  });
});