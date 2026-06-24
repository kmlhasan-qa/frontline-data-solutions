import { expect, type Page } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  private username = this.page.locator('[data-test="username"]');
  private password = this.page.locator('[data-test="password"]');
  private loginBtn = this.page.locator('[data-test="login-button"]');

  async goto() {
    await this.page.goto('/');
  }

  async login(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginBtn.click();
  }

  async loginAndExpectSuccess(username: string, password: string) {
    await this.login(username, password);
    await expect(this.page).toHaveURL(/.*inventory/);
  }
}