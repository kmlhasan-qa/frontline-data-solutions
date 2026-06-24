import { expect, type Page } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  private username = this.page.locator('[data-test="username"]');
  private password = this.page.locator('[data-test="password"]');
  private loginBtn = this.page.locator('[data-test="login-button"]');

  async goto() {
    await this.page.goto('/');
  }

  async login(user: string, pass: string) {
    await this.username.fill(user);
    await this.password.fill(pass);
    await this.loginBtn.click();
    await expect(this.page).toHaveURL(/.*inventory/);
  }
}