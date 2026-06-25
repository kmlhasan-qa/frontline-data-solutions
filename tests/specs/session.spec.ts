import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { login, logout } from '../../helpers/auth.helper';

/**
 * Session isolation scenarios:
 * Ensure one user's session data does not leak into another user's session.
 */
test.describe('TC-008 Session Isolation', () => {
  test('cart state should not persist across different user sessions', async ({ page }) => {
    const inventory = new InventoryPage(page);

    /**
     * Step 1:
     * Login as first user (standard_user)
     */
    await test.step('Login as standard_user', async () => {
      await login(page, {
        username: 'standard_user',
        password: 'secret_sauce'
      });
    });

    /**
     * Step 2:
     * Add product into cart
     */
    await test.step('Add product to cart as standard_user', async () => {
      await inventory.addFirstProduct();
      await inventory.expectCartCount('1');
    });

    /**
     * Step 3:
     * Logout from first user session
     */
    await test.step('Logout from standard_user', async () => {
      await logout(page);
    });

    /**
     * Step 4:
     * Login as second user (problem_user)
     */
    await test.step('Login as problem_user', async () => {
      await login(page, {
        username: 'problem_user',
        password: 'secret_sauce'
      });
    });

    /**
     * Step 5:
     * Validate cart is empty for second user
     *
     * Expected:
     * Cart from previous user must not persist.
     */
    await test.step('Verify cart is empty for second user', async () => {
      await expect(
        page.locator('.shopping_cart_badge')
      ).toHaveCount(0);
    });
  });
});