import { expect, type Page } from '@playwright/test';

type LoginOptions = {
  username?: string;
  password?: string;
};

const DEFAULT_USERNAME = process.env.SHOP_USERNAME ?? 'standard_user';
const DEFAULT_PASSWORD = process.env.SHOP_PASSWORD ?? 'secret_sauce';

const SELECTORS = {
  username: '[data-test="username"]',
  password: '[data-test="password"]',
  loginButton: '[data-test="login-button"]',
  burgerMenu: '#react-burger-menu-btn',
  logoutLink: '#logout_sidebar_link'
};

export async function login(
  page: Page,
  options?: LoginOptions
) {
  const username = options?.username ?? DEFAULT_USERNAME;
  const password = options?.password ?? DEFAULT_PASSWORD;

  await page.goto('/');

  await page.locator(SELECTORS.username).fill(username);
  await page.locator(SELECTORS.password).fill(password);
  await page.locator(SELECTORS.loginButton).click();

  await expect(page).toHaveURL(/inventory/);
}

export async function logout(page: Page) {
  await page.locator(SELECTORS.burgerMenu).click();

  const logoutLink = page.locator(SELECTORS.logoutLink);

  await expect(logoutLink).toBeVisible();
  await logoutLink.click();

  await expect(
    page.locator(SELECTORS.loginButton)
  ).toBeVisible();
}