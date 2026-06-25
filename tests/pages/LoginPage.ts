import { expect, type Page } from '@playwright/test';

/**
 * Page Object for Login page
 *
 * Covers:
 * - Login actions
 * - Login validation
 */
export class LoginPage {
  constructor(private page: Page) {}

  /**
   * Common selectors used in login page
   */
  private selectors = {
    usernameInput: '[data-test="username"]',
    passwordInput: '[data-test="password"]',
    loginButton: '[data-test="login-button"]',
    errorBanner: '[data-test="error"]'
  };

  /**
   * Navigate to login page
   */
  async goto() {
    await this.page.goto('/');
  }

  /**
   * Perform login action
   */
  async login(username: string, password: string) {
    await this.page
      .locator(this.selectors.usernameInput)
      .fill(username);

    await this.page
      .locator(this.selectors.passwordInput)
      .fill(password);

    await this.page
      .locator(this.selectors.loginButton)
      .click();
  }

  /**
   * Login and validate successful redirect to inventory page
   */
  async loginAndExpectSuccess(
    username: string,
    password: string
  ) {
    await this.login(username, password);

    await expect(this.page).toHaveURL(/inventory/);
  }

  /**
   * Get login error message
   */
  async getErrorMessage() {
    return this.page
      .locator(this.selectors.errorBanner)
      .textContent();
  }
}