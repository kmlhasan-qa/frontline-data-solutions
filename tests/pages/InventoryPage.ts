import { expect, type Page } from '@playwright/test';

/**
 * Page Object for Inventory page
 *
 * Covers:
 * - Inventory validation
 * - Product actions
 * - Cart actions
 * - Sorting
 */
export class InventoryPage {
  constructor(private page: Page) {}

  /**
   * Common selectors used in inventory page
   */
  private selectors = {
    title: '.title',
    productItem: '.inventory_item',
    productName: '.inventory_item_name',
    productPrice: '.inventory_item_price',

    cartBadge: '.shopping_cart_badge',
    cartLink: '.shopping_cart_link',

    sortDropdown: '.product_sort_container'
  };

  /**
   * Validate inventory page loaded successfully
   */
  async expectLoaded() {
    await expect(
      this.page.locator(this.selectors.title)
    ).toHaveText('Products');

    await expect(
      this.page.locator(this.selectors.productItem)
    ).toHaveCount(6);
  }

  /**
   * Add specific product into cart by product name
   */
  async addProduct(productName: string) {
    await this.page
      .locator(this.selectors.productItem)
      .filter({ hasText: productName })
      .locator('button')
      .click();
  }

  /**
   * Add first available product into cart
   */
  async addFirstProduct() {
    await this.page
      .locator(this.selectors.productItem)
      .first()
      .locator('button')
      .click();
  }

  /**
   * Open cart page
   */
  async openCart() {
    await this.page.locator(this.selectors.cartLink).click();
  }

  /**
   * Validate cart badge count
   */
  async expectCartCount(count: string) {
    await expect(
      this.page.locator(this.selectors.cartBadge)
    ).toHaveText(count);
  }

  /**
   * Validate cart badge is removed (empty cart)
   */
  async expectCartEmpty() {
    await expect(
      this.page.locator(this.selectors.cartBadge)
    ).toHaveCount(0);
  }

  /**
   * Validate cart badge is hidden
   */
  async expectCartBadgeHidden() {
    await expect(
      this.page.locator(this.selectors.cartBadge)
    ).toBeHidden();
  }

  /**
   * Get all product names from inventory page
   */
  async getProductNames() {
    return await this.page
      .locator(this.selectors.productName)
      .allTextContents();
  }

  /**
   * Get all product prices from inventory page
   */
  async getProductPrices() {
    const prices = await this.page
      .locator(this.selectors.productPrice)
      .allTextContents();

    return prices.map(price =>
      parseFloat(price.replace('$', ''))
    );
  }

  /**
   * Apply sorting filter
   *
   * Options:
   * - az   : Name A-Z
   * - za   : Name Z-A
   * - lohi : Price Low-High
   * - hilo : Price High-Low
   */
  async sortBy(value: 'az' | 'za' | 'lohi' | 'hilo') {
    await this.page.selectOption(
      this.selectors.sortDropdown,
      value
    );
  }
}