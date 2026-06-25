import { test, expect, type Page } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { login } from '../../helpers/auth.helper';

/**
 * Users provided by SauceDemo to simulate different system behaviors:
 * - standard_user             : Normal behavior
 * - problem_user              : UI / flow issues
 * - performance_glitch_user   : Slow performance
 * - error_user                : Backend / API errors
 * - visual_user               : Visual regression issues
 */
const USERS = [
  'standard_user',
  'problem_user',
  'performance_glitch_user',
  'error_user',
  'visual_user'
];

/**
 * Attach listeners to capture:
 * - HTTP/network failures (status >= 400)
 * - Browser console errors
 */
function setupMonitoring(
  page: Page,
  username: string,
  networkErrors: string[],
  browserErrors: string[]
) {
  page.on('response', async (response) => {
    if (response.status() >= 400) {
      const error = `${response.status()} - ${response.url()}`;
      networkErrors.push(error);
      console.log(`[${username}] Network Error: ${error}`);
    }
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const error = msg.text();
      browserErrors.push(error);
      console.log(`[${username}] Browser Error: ${error}`);
    }
  });
}

test.describe('TC-007 Checkout across all users', () => {
  for (const username of USERS) {
    test(`checkout flow - ${username}`, async ({ page }) => {
      const networkErrors: string[] = [];
      const browserErrors: string[] = [];
      const flowLogs: string[] = [];

      const logStep = (message: string) => {
        const log = `[${username}] ${message}`;
        console.log(log);
        flowLogs.push(log);
      };

      // Setup monitoring for observability
      setupMonitoring(page, username, networkErrors, browserErrors);

      const inventory = new InventoryPage(page);
      const cart = new CartPage(page);

      /**
       * Step 1: Login
       */
      await test.step('Login', async () => {
        await login(page, {
          username,
          password: 'secret_sauce'
        });

        logStep('Login successful');
      });

      /**
       * Step 2: Add product to cart
       */
      await test.step('Add product to cart', async () => {
        await inventory.addFirstProduct();
        logStep('First product added');
      });

      /**
       * Step 3: Open cart
       */
      await test.step('Open cart', async () => {
        await inventory.openCart();
        logStep('Cart opened');
      });

      /**
       * Step 4: Fill checkout form
       */
      await test.step('Fill checkout info', async () => {
        await cart.checkout();
        logStep('Checkout form filled');

        await page.screenshot({
          path: `screenshots/${username}-checkout-step1.png`
        });
      });

      /**
       * Step 5: Continue checkout
       */
      await test.step('Continue checkout', async () => {
        await cart.continueCheckout();
        logStep(`Moved to: ${page.url()}`);

        await page.screenshot({
          path: `screenshots/${username}-checkout-step2.png`
        });
      });

      /**
       * Step 6: Complete checkout
       */
      await test.step('Finish checkout', async () => {
        await cart.finishCheckout();
        logStep('Finish checkout clicked');

        await page.screenshot({
          path: `screenshots/${username}-checkout-complete.png`
        });
      });

      /**
       * Step 7: Validate checkout success
       */
      await test.step('Validate success', async () => {
        await expect(page.locator('.complete-header'))
          .toHaveText('Thank you for your order!');

        logStep('Checkout completed successfully');
      });

      /**
       * Attach artifacts to Playwright report
       */
      await test.info().attach(`${username}-flow-log`, {
        body: flowLogs.join('\n'),
        contentType: 'text/plain'
      });

      await test.info().attach(`${username}-network-log`, {
        body: networkErrors.length
          ? networkErrors.join('\n')
          : 'No network errors detected',
        contentType: 'text/plain'
      });

      await test.info().attach(`${username}-browser-log`, {
        body: browserErrors.length
          ? browserErrors.join('\n')
          : 'No browser console errors detected',
        contentType: 'text/plain'
      });

      /**
       * Final validation:
       * Even if checkout succeeds, no network error should occur.
       */
      expect(
        networkErrors,
        `[${username}] Network errors found: ${networkErrors.join(', ')}`
      ).toEqual([]);
    });
  }
});