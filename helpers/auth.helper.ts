import { expect, type Page } from '@playwright/test';

/**
 * Login options for custom user login.
 * Defaults to standard_user when no options are provided.
 */
type LoginOptions = {
  username?: string;
  password?: string;
};

/**
 * Default credentials.
 * Can be overridden via environment variables.
 */
const DEFAULT_CREDENTIALS = {
  username: process.env.SHOP_USERNAME ?? 'standard_user',
  password: process.env.SHOP_PASSWORD ?? 'secret_sauce'
};

/**
 * Common selectors used in authentication flow.
 */
const SELECTORS = {
  usernameInput: '[data-test="username"]',
  passwordInput: '[data-test="password"]',
  loginButton: '[data-test="login-button"]',
  burgerMenuButton: '#react-burger-menu-btn',
  logoutLink: '#logout_sidebar_link'
};

/**
 * Login helper
 *
 * Supports:
 * - Default login (standard_user)
 * - Custom user login (problem_user, error_user, etc.)
 */
export async function login(
  page: Page,
  options?: LoginOptions
) {
  const username =
    options?.username ?? DEFAULT_CREDENTIALS.username;

  const password =
    options?.password ?? DEFAULT_CREDENTIALS.password;

  await page.goto('/');

  await page.locator(SELECTORS.usernameInput).fill(username);
  await page.locator(SELECTORS.passwordInput).fill(password);
  await page.locator(SELECTORS.loginButton).click();

  // Successful login should redirect user to inventory page
  await expect(page).toHaveURL(/inventory/);
}

/**
 * Logout helper
 *
 * Expected behavior:
 * - Open burger menu
 * - Click logout
 * - User redirected to login page
 */
export async function logout(page: Page) {
  await page.locator(SELECTORS.burgerMenuButton).click();

  const logoutLink = page.locator(SELECTORS.logoutLink);

  await expect(logoutLink).toBeVisible();
  await logoutLink.click();

  // Verify user returned to login page
  await expect(
    page.locator(SELECTORS.loginButton)
  ).toBeVisible();
}