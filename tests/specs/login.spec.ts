import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const PASSWORD = 'secret_sauce';

const users = [
  { username: 'standard_user', shouldPass: true },
  { username: 'locked_out_user', shouldPass: false },
  { username: 'problem_user', shouldPass: true },
  { username: 'performance_glitch_user', shouldPass: true },
  { username: 'error_user', shouldPass: true },
  { username: 'visual_user', shouldPass: true },
];

test.describe('Login scenarios', () => {
  users.forEach(({ username, shouldPass }) => {
    test(`login with ${username}`, async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.goto();
      await loginPage.login(username, PASSWORD);

      if (shouldPass) {
        await expect(page).toHaveURL(/.*inventory/);
        await expect(page.locator('.title')).toHaveText('Products');
      } else {
        await expect(page.locator('[data-test="error"]')).toBeVisible();
        await expect(page.locator('[data-test="error"]')).toContainText(
          'Sorry, this user has been locked out.'
        );
      }
    });
  });

  test('performance glitch user login performance', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();

    const start = Date.now();
    await loginPage.loginAndExpectSuccess(
      'performance_glitch_user',
      PASSWORD
    );
    const end = Date.now();

    console.log(`Login took ${end - start} ms`);
  });

  // Visual validation test for the inventory list page. Make sure to run this using npx playwright test --update-snapshots
    test('visual user screenshot validation', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.loginAndExpectSuccess('visual_user', PASSWORD);

    await expect(page.locator('.inventory_list')).toHaveScreenshot(
        'inventory-list.png',
        {
        animations: 'disabled'
        }
    );
    });
});