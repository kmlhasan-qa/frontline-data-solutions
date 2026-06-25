import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const PASSWORD = 'secret_sauce';

/**
 * Users expected to login successfully.
 */
const validUsers = [
  'standard_user',
  'problem_user',
  'performance_glitch_user',
  'error_user',
  'visual_user',
];

/**
 * Users expected to fail login.
 */
const invalidUsers = [
  'locked_out_user',
];

/**
 * Positive login scenarios.
 */
test.describe('TC-001 Positive Login Scenarios', () => {
  for (const username of validUsers) {
    test(`login success: ${username}`, async ({ page }, testInfo) => {
      const loginPage = new LoginPage(page);
      const logs: string[] = [];

      const log = (message: string) => {
        const line = `[${username}] ${message}`;
        logs.push(line);
        console.log(line);
      };

      try {
        await test.step('Open login page', async () => {
          log('Opening login page');
          await loginPage.goto();
        });

        await test.step('Login with valid credentials', async () => {
          log('Submitting credentials');
          await loginPage.login(username, PASSWORD);
        });

        await test.step('Validate successful login', async () => {
          const url = page.url();
          log(`Current URL: ${url}`);

          const errorLocator = page.locator('[data-test="error"]');
          const hasError = await errorLocator.isVisible().catch(() => false);

          if (hasError) {
            const errorText = await errorLocator.textContent();
            log(`Unexpected UI Error: ${errorText}`);
            throw new Error(`Unexpected login error: ${errorText}`);
          }

          await expect(page).toHaveURL(/inventory/);
          await expect(page.locator('.title')).toHaveText('Products');

          log('Login SUCCESS');
        });
      } catch (error: any) {
        log(`TEST FAILED: ${error.message}`);

        await testInfo.attach('login-debug-log', {
          body: logs.join('\n'),
          contentType: 'text/plain',
        });

        throw error;
      }

      await testInfo.attach('login-debug-log', {
        body: logs.join('\n'),
        contentType: 'text/plain',
      });
    });
  }
});

/**
 * Negative login scenarios.
 */
test.describe('TC-002 Negative Login Scenarios', () => {
  for (const username of invalidUsers) {
    test(`login failure: ${username}`, async ({ page }, testInfo) => {
      const loginPage = new LoginPage(page);
      const logs: string[] = [];

      const log = (message: string) => {
        const line = `[${username}] ${message}`;
        logs.push(line);
        console.log(line);
      };

      try {
        await test.step('Open login page', async () => {
          log('Opening login page');
          await loginPage.goto();
        });

        await test.step('Login with invalid credentials', async () => {
          log('Submitting credentials');
          await loginPage.login(username, PASSWORD);
        });

        await test.step('Validate failed login', async () => {
          const errorBanner = page.locator('[data-test="error"]');

          await expect(errorBanner).toBeVisible();

          const errorText = await errorBanner.textContent();
          log(`Expected UI Error: ${errorText}`);

          await expect(errorBanner).toContainText(
            'Sorry, this user has been locked out.'
          );

          log('Login FAILURE validated successfully');
        });
      } catch (error: any) {
        log(`TEST FAILED: ${error.message}`);

        await testInfo.attach('login-debug-log', {
          body: logs.join('\n'),
          contentType: 'text/plain',
        });

        throw error;
      }

      await testInfo.attach('login-debug-log', {
        body: logs.join('\n'),
        contentType: 'text/plain',
      });
    });
  }
});