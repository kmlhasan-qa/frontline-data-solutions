import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const PASSWORD = 'secret_sauce';

/**
 * SauceDemo users used for different behavior simulations.
 */
const users = [
  { username: 'standard_user', shouldPass: true },
  { username: 'locked_out_user', shouldPass: false },
  { username: 'problem_user', shouldPass: true },
  { username: 'performance_glitch_user', shouldPass: true },
  { username: 'error_user', shouldPass: true },
  { username: 'visual_user', shouldPass: true }
];

/**
 * Positive and role-based login scenarios
 */
test.describe('Login Scenarios', () => {
  users.forEach(({ username, shouldPass }) => {
    test(`login with ${username}`, async ({ page }) => {
      const loginPage = new LoginPage(page);

      await test.step('Open login page', async () => {
        await loginPage.goto();
      });

      await test.step(`Login as ${username}`, async () => {
        await loginPage.login(username, PASSWORD);
      });

      if (shouldPass) {
        await test.step('Verify successful login', async () => {
          await expect(page).toHaveURL(/inventory/);
          await expect(page.locator('.title')).toHaveText('Products');
        });
      } else {
        await test.step('Verify login failure', async () => {
          const errorBanner = page.locator('[data-test="error"]');

          await expect(errorBanner).toBeVisible();
          await expect(errorBanner).toContainText(
            'Sorry, this user has been locked out.'
          );
        });
      }
    });
  });
});

/**
 * Negative login scenarios:
 * Validate form validation and invalid credential handling.
 */
test.describe('Negative Login Scenarios', () => {
  test('login with empty username', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('', PASSWORD);

    await expect(page.locator('[data-test="error"]'))
      .toContainText('Username is required');
  });

  test('login with empty password', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', '');

    await expect(page.locator('[data-test="error"]'))
      .toContainText('Password is required');
  });

  test('login with empty credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('', '');

    await expect(page.locator('[data-test="error"]'))
      .toContainText('Username is required');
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

/**
 * Performance validation:
 * Ensure login performance remains acceptable.
 */
test.describe('Performance Validation', () => {
  test('performance glitch user login performance', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();

    const start = Date.now();

    await loginPage.loginAndExpectSuccess(
      'performance_glitch_user',
      PASSWORD
    );

    const duration = Date.now() - start;

    console.log(`Login took ${duration} ms`);

    expect(duration).toBeLessThan(10000);
  });
});

/**
 * Visual regression validation:
 * Detect unexpected UI changes.
 */
test.describe('Visual Regression', () => {
  test('visual user screenshot validation', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.loginAndExpectSuccess('visual_user', PASSWORD);

    await expect(page.locator('.inventory_list'))
      .toHaveScreenshot('inventory-list.png', {
        animations: 'disabled'
      });
  });
});