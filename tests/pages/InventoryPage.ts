import { expect, type Page } from '@playwright/test';

export class InventoryPage {
  constructor(private page: Page) {}

  private productItem = this.page.locator('.inventory_item');
  private cartBadge = this.page.locator('.shopping_cart_badge');
  private cartLink = this.page.locator('.shopping_cart_link');

  async expectLoaded() {
    await expect(this.page.locator('.title')).toHaveText('Products');
    await expect(this.productItem).toHaveCount(6);
  }

  async addProduct(productName: string) {
    await this.productItem
      .filter({ hasText: productName })
      .locator('button')
      .click();
  }

  async addFirstProduct() {
    await this.productItem.first().locator('button').click();
  }

  async openCart() {
    await this.cartLink.click();
  }

  async expectCartCount(count: string) {
    await expect(this.cartBadge).toHaveText(count);
  }

  // Handles "badge disappears when cart = 0"
  async expectCartEmpty() {
    await expect(this.cartBadge).toHaveCount(0);
  }

  // More robust alternative (recommended for flaky UI)
  async expectCartBadgeHidden() {
    await expect(this.cartBadge).toBeHidden();
  }
}