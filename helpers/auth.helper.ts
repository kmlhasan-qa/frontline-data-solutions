import { expect, type Page } from '@playwright/test';

const USERNAME = process.env.SHOP_USERNAME ?? 'standard_user';
const PASSWORD = process.env.SHOP_PASSWORD ?? 'secret_sauce';

export async function login(page: Page) {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill(USERNAME);
  await page.locator('[data-test="password"]').fill(PASSWORD);
  await page.locator('[data-test="login-button"]').click();
  await expect(page).toHaveURL(/.*inventory/);
}