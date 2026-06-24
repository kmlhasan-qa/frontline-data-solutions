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

  async expectCartEmpty() {
    await expect(this.cartBadge).toHaveCount(0);
  }

  async expectCartBadgeHidden() {
    await expect(this.cartBadge).toBeHidden();
  }

  async getProductNames() {
    return await this.page.locator('.inventory_item_name').allTextContents();
  }

  async getProductPrices() {
    const prices = await this.page.locator('.inventory_item_price').allTextContents();
    return prices.map(p => parseFloat(p.replace('$', '')));
  }

  async sortBy(value: 'az' | 'za' | 'lohi' | 'hilo') {
    await this.page.selectOption('.product_sort_container', value);
  }
}