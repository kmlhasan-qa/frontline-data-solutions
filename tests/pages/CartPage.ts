import { expect, type Page } from '@playwright/test';

/**
 * Page Object for Cart and Checkout flows
 *
 * Covers:
 * - Cart validation
 * - Product removal
 * - Checkout process
 * - Continue shopping navigation
 */
export class CartPage {
  constructor(private page: Page) {}

  /**
   * Common selectors used in cart and checkout flow
   */
  private selectors = {
    cartItem: '.cart_item',
    productName: '.inventory_item_name',
    removeButton: 'button:has-text("Remove")',

    checkoutButton: '[data-test="checkout"]',
    continueShoppingButton: '[data-test="continue-shopping"]',

    firstNameInput: '[data-test="firstName"]',
    lastNameInput: '[data-test="lastName"]',
    postalCodeInput: '[data-test="postalCode"]',

    continueButton: '[data-test="continue"]',
    finishButton: '[data-test="finish"]'
  };

  /**
   * Validate product exists in cart
   */
  async expectProduct(productName: string) {
    await expect(
      this.page.locator(this.selectors.productName)
    ).toContainText(productName);
  }

  /**
   * Remove product from cart
   */
  async removeProduct() {
    await this.page.locator(this.selectors.removeButton).click();
  }

  /**
   * Validate cart is empty
   */
  async expectEmpty() {
    await expect(
      this.page.locator(this.selectors.cartItem)
    ).toHaveCount(0);
  }

  /**
   * Start checkout and fill customer information
   */
  async checkout(
    firstName = 'QA',
    lastName = 'Automation',
    postalCode = '12345'
  ) {
    await this.page.locator(this.selectors.checkoutButton).click();

    await this.page
      .locator(this.selectors.firstNameInput)
      .fill(firstName);

    await this.page
      .locator(this.selectors.lastNameInput)
      .fill(lastName);

    await this.page
      .locator(this.selectors.postalCodeInput)
      .fill(postalCode);
  }

  /**
   * Continue to checkout overview page
   */
  async continueCheckout() {
    await this.page.locator(this.selectors.continueButton).click();
  }

  /**
   * Complete checkout process
   */
  async finishCheckout() {
    await this.page.locator(this.selectors.finishButton).click();
  }

  /**
   * Return to inventory page from cart
   */
  async continueShopping() {
    await this.page
      .locator(this.selectors.continueShoppingButton)
      .click();
  }
}