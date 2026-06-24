import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { login } from '../../helpers/auth.helper';

const USERS = [
  'standard_user',
  'problem_user',
  'performance_glitch_user',
  'error_user',
  'visual_user'
];

test.describe('Checkout across all users', () => {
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

      page.on('response', async (response) => {
        if (response.status() >= 400) {
          const error = `${response.status()} - ${response.url()}`;
          networkErrors.push(error);
          console.log(`[${username}] Network Error: ${error}`);
        }
      });

      page.on('console', msg => {
        if (msg.type() === 'error') {
          const error = msg.text();
          browserErrors.push(error);
          console.log(`[${username}] Browser Error: ${error}`);
        }
      });

      await test.step('Login', async () => {
        await login(page, {
          username,
          password: 'secret_sauce'
        });

        logStep('Login successful');
      });

      const inventory = new InventoryPage(page);
      const cart = new CartPage(page);

      await test.step('Add product to cart', async () => {
        await inventory.addFirstProduct();
        logStep('First product added');
      });

      await test.step('Open cart', async () => {
        await inventory.openCart();
        logStep('Cart opened');
      });

      await test.step('Fill checkout info', async () => {
        await cart.checkout();
        logStep('Checkout form filled');

        await page.screenshot({
          path: `screenshots/${username}-checkout-step1.png`
        });
      });

      await test.step('Continue checkout', async () => {
        await cart.continueCheckout();
        logStep(`Moved to: ${page.url()}`);

        await page.screenshot({
          path: `screenshots/${username}-checkout-step2.png`
        });
      });

      await test.step('Finish checkout', async () => {
        await cart.finishCheckout();
        logStep('Finish checkout clicked');

        await page.screenshot({
          path: `screenshots/${username}-checkout-complete.png`
        });
      });

      await test.step('Validate success', async () => {
        await expect(page.locator('.complete-header'))
          .toHaveText('Thank you for your order!');

        logStep('Checkout completed successfully');
      });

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

      expect(
        networkErrors,
        `[${username}] Network errors found: ${networkErrors.join(', ')}`
      ).toEqual([]);
    });
  }
});