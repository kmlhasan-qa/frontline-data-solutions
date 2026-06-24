import { expect, type Page } from '@playwright/test';

type LoginOptions = {
  username?: string;
  password?: string;
};

const DEFAULT_USERNAME = process.env.SHOP_USERNAME ?? 'standard_user';
const DEFAULT_PASSWORD = process.env.SHOP_PASSWORD ?? 'secret_sauce';

export async function login(
  page: Page,
  options?: LoginOptions
) {
  const username = options?.username ?? DEFAULT_USERNAME;
  const password = options?.password ?? DEFAULT_PASSWORD;

  await page.goto('/');
  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();

  await expect(page).toHaveURL(/.*inventory/);
}