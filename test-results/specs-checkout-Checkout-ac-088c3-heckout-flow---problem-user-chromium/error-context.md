# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: specs/checkout.spec.ts >> Checkout across all users >> checkout flow - problem_user
- Location: tests/specs/checkout.spec.ts:52:9

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('[data-test="finish"]')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e4]:
    - generic [ref=e5]:
      - generic [ref=e6]:
        - generic [ref=e7]:
          - button "Open Menu" [ref=e8] [cursor=pointer]
          - img "Open Menu" [ref=e9]
        - generic [ref=e11]: Swag Labs
        - generic [ref=e14]: "1"
      - generic [ref=e16]: "Checkout: Your Information"
    - generic [ref=e19]:
      - generic [ref=e20]:
        - generic [ref=e21]:
          - textbox "First Name" [ref=e22]: Automation
          - img [ref=e23]
        - generic [ref=e25]:
          - textbox "Last Name" [ref=e26]
          - img [ref=e27]
        - generic [ref=e29]:
          - textbox "Zip/Postal Code" [ref=e30]: "12345"
          - img [ref=e31]
        - 'heading "Error: Last Name is required" [level=3] [ref=e34]':
          - button [ref=e35] [cursor=pointer]:
            - img [ref=e36]
          - text: "Error: Last Name is required"
      - generic [ref=e38]:
        - button "Go back Cancel" [ref=e39] [cursor=pointer]:
          - img "Go back" [ref=e40]
          - text: Cancel
        - button "Continue" [active] [ref=e41] [cursor=pointer]
  - contentinfo [ref=e42]:
    - list [ref=e43]:
      - listitem [ref=e44]:
        - link "Twitter" [ref=e45] [cursor=pointer]:
          - /url: https://twitter.com/saucelabs
      - listitem [ref=e46]:
        - link "Facebook" [ref=e47] [cursor=pointer]:
          - /url: https://www.facebook.com/saucelabs
      - listitem [ref=e48]:
        - link "LinkedIn" [ref=e49] [cursor=pointer]:
          - /url: https://www.linkedin.com/company/sauce-labs/
    - generic [ref=e50]: © 2026 Sauce Labs. All Rights Reserved. Terms of Service | Privacy Policy
```

# Test source

```ts
  1   | import { expect, type Page } from '@playwright/test';
  2   | 
  3   | /**
  4   |  * Page Object for Cart and Checkout flows
  5   |  *
  6   |  * Covers:
  7   |  * - Cart validation
  8   |  * - Product removal
  9   |  * - Checkout process
  10  |  * - Continue shopping navigation
  11  |  */
  12  | export class CartPage {
  13  |   constructor(private page: Page) {}
  14  | 
  15  |   /**
  16  |    * Common selectors used in cart and checkout flow
  17  |    */
  18  |   private selectors = {
  19  |     cartItem: '.cart_item',
  20  |     productName: '.inventory_item_name',
  21  |     removeButton: 'button:has-text("Remove")',
  22  | 
  23  |     checkoutButton: '[data-test="checkout"]',
  24  |     continueShoppingButton: '[data-test="continue-shopping"]',
  25  | 
  26  |     firstNameInput: '[data-test="firstName"]',
  27  |     lastNameInput: '[data-test="lastName"]',
  28  |     postalCodeInput: '[data-test="postalCode"]',
  29  | 
  30  |     continueButton: '[data-test="continue"]',
  31  |     finishButton: '[data-test="finish"]'
  32  |   };
  33  | 
  34  |   /**
  35  |    * Validate product exists in cart
  36  |    */
  37  |   async expectProduct(productName: string) {
  38  |     await expect(
  39  |       this.page.locator(this.selectors.productName)
  40  |     ).toContainText(productName);
  41  |   }
  42  | 
  43  |   /**
  44  |    * Remove product from cart
  45  |    */
  46  |   async removeProduct() {
  47  |     await this.page.locator(this.selectors.removeButton).click();
  48  |   }
  49  | 
  50  |   /**
  51  |    * Validate cart is empty
  52  |    */
  53  |   async expectEmpty() {
  54  |     await expect(
  55  |       this.page.locator(this.selectors.cartItem)
  56  |     ).toHaveCount(0);
  57  |   }
  58  | 
  59  |   /**
  60  |    * Start checkout and fill customer information
  61  |    */
  62  |   async checkout(
  63  |     firstName = 'QA',
  64  |     lastName = 'Automation',
  65  |     postalCode = '12345'
  66  |   ) {
  67  |     await this.page.locator(this.selectors.checkoutButton).click();
  68  | 
  69  |     await this.page
  70  |       .locator(this.selectors.firstNameInput)
  71  |       .fill(firstName);
  72  | 
  73  |     await this.page
  74  |       .locator(this.selectors.lastNameInput)
  75  |       .fill(lastName);
  76  | 
  77  |     await this.page
  78  |       .locator(this.selectors.postalCodeInput)
  79  |       .fill(postalCode);
  80  |   }
  81  | 
  82  |   /**
  83  |    * Continue to checkout overview page
  84  |    */
  85  |   async continueCheckout() {
  86  |     await this.page.locator(this.selectors.continueButton).click();
  87  |   }
  88  | 
  89  |   /**
  90  |    * Complete checkout process
  91  |    */
  92  |   async finishCheckout() {
> 93  |     await this.page.locator(this.selectors.finishButton).click();
      |                                                          ^ Error: locator.click: Test timeout of 30000ms exceeded.
  94  |   }
  95  | 
  96  |   /**
  97  |    * Return to inventory page from cart
  98  |    */
  99  |   async continueShopping() {
  100 |     await this.page
  101 |       .locator(this.selectors.continueShoppingButton)
  102 |       .click();
  103 |   }
  104 | }
```