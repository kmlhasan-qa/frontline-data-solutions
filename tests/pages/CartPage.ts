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
}