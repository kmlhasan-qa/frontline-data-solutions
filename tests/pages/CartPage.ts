import { expect, type Page } from '@playwright/test';

export class CartPage {
  constructor(private page: Page) {}

  async expectProduct(productName: string) {
    await expect(
      this.page.locator('.inventory_item_name')
    ).toContainText(productName);
  }

  async removeProduct() {
    await this.page.locator('button:has-text("Remove")').click();
  }

  async expectEmpty() {
    await expect(this.page.locator('.cart_item')).toHaveCount(0);
  }

  async checkout(
    firstName = 'QA',
    lastName = 'Automation',
    postalCode = '12345'
  ) {
    await this.page.locator('[data-test="checkout"]').click();

    await this.page.locator('[data-test="firstName"]').fill(firstName);
    await this.page.locator('[data-test="lastName"]').fill(lastName);
    await this.page.locator('[data-test="postalCode"]').fill(postalCode);
  }

  async continueCheckout() {
    await this.page.locator('[data-test="continue"]').click();
  }

  async finishCheckout() {
    await this.page.locator('[data-test="finish"]').click();
  }

  async continueShopping() {
    await this.page.locator('[data-test="continue-shopping"]').click();
  }
}