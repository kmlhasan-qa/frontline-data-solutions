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

  // Positive + role-based scenarios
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

  // Negative scenarios
  test.describe('Negative login scenarios', () => {
    test('login with empty username', async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.goto();
      await loginPage.login('', PASSWORD);

      await expect(page.locator('[data-test="error"]')).toContainText(
        'Username is required'
      );
    });

    test('login with empty password', async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.goto();
      await loginPage.login('standard_user', '');

      await expect(page.locator('[data-test="error"]')).toContainText(
        'Password is required'
      );
    });

    test('login with empty credentials', async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.goto();
      await loginPage.login('', '');

      await expect(page.locator('[data-test="error"]')).toContainText(
        'Username is required'
      );
    });

    test('login with invalid credentials', async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.goto();
      await loginPage.login('invalid_user', 'wrong_password');

      await expect(page.locator('[data-test="error"]')).toBeVisible();
    });

    test('login with SQL injection-like input', async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.goto();
      await loginPage.login("' OR 1=1 --", "' OR 1=1 --");

      await expect(page.locator('[data-test="error"]')).toBeVisible();
    });

    test('login with whitespace input', async ({ page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.goto();
      await loginPage.login('   ', '   ');

      await expect(page.locator('[data-test="error"]')).toBeVisible();
    });
  });

  // Performance test
  test('performance glitch user login performance', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();

    const start = Date.now();
    await loginPage.loginAndExpectSuccess(
      'performance_glitch_user',
      PASSWORD
    );
    const end = Date.now();

    const duration = end - start;
    console.log(`Login took ${duration} ms`);

    expect(duration).toBeLessThan(10000);
  });

  // Visual regression test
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