# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: specs/checkout.spec.ts >> Checkout across all users >> checkout flow - error_user
- Location: tests/specs/checkout.spec.ts:52:9

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('.complete-header')
Expected: "Thank you for your order!"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 5000ms
  - waiting for locator('.complete-header')

```

```yaml
- button "Open Menu"
- img "Open Menu"
- text: "Swag Labs 1 Checkout: Overview QTY Description 1"
- link "Sauce Labs Backpack":
  - /url: "#"
- text: "carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection. $29.99 Payment Information: SauceCard #31337 Shipping Information: Free Pony Express Delivery! Price Total Item total: $29.99 Tax: $2.40 Total: $32.39"
- button "Go back Cancel":
  - img "Go back"
  - text: Cancel
- button "Finish"
- contentinfo:
  - list:
    - listitem:
      - link "Twitter":
        - /url: https://twitter.com/saucelabs
    - listitem:
      - link "Facebook":
        - /url: https://www.facebook.com/saucelabs
    - listitem:
      - link "LinkedIn":
        - /url: https://www.linkedin.com/company/sauce-labs/
  - text: © 2026 Sauce Labs. All Rights Reserved. Terms of Service | Privacy Policy
```

# Test source

```ts
  38  |     }
  39  |   });
  40  | 
  41  |   page.on('console', (msg) => {
  42  |     if (msg.type() === 'error') {
  43  |       const error = msg.text();
  44  |       browserErrors.push(error);
  45  |       console.log(`[${username}] Browser Error: ${error}`);
  46  |     }
  47  |   });
  48  | }
  49  | 
  50  | test.describe('Checkout across all users', () => {
  51  |   for (const username of USERS) {
  52  |     test(`checkout flow - ${username}`, async ({ page }) => {
  53  |       const networkErrors: string[] = [];
  54  |       const browserErrors: string[] = [];
  55  |       const flowLogs: string[] = [];
  56  | 
  57  |       const logStep = (message: string) => {
  58  |         const log = `[${username}] ${message}`;
  59  |         console.log(log);
  60  |         flowLogs.push(log);
  61  |       };
  62  | 
  63  |       // Setup monitoring for observability
  64  |       setupMonitoring(page, username, networkErrors, browserErrors);
  65  | 
  66  |       const inventory = new InventoryPage(page);
  67  |       const cart = new CartPage(page);
  68  | 
  69  |       /**
  70  |        * Step 1: Login
  71  |        */
  72  |       await test.step('Login', async () => {
  73  |         await login(page, {
  74  |           username,
  75  |           password: 'secret_sauce'
  76  |         });
  77  | 
  78  |         logStep('Login successful');
  79  |       });
  80  | 
  81  |       /**
  82  |        * Step 2: Add product to cart
  83  |        */
  84  |       await test.step('Add product to cart', async () => {
  85  |         await inventory.addFirstProduct();
  86  |         logStep('First product added');
  87  |       });
  88  | 
  89  |       /**
  90  |        * Step 3: Open cart
  91  |        */
  92  |       await test.step('Open cart', async () => {
  93  |         await inventory.openCart();
  94  |         logStep('Cart opened');
  95  |       });
  96  | 
  97  |       /**
  98  |        * Step 4: Fill checkout form
  99  |        */
  100 |       await test.step('Fill checkout info', async () => {
  101 |         await cart.checkout();
  102 |         logStep('Checkout form filled');
  103 | 
  104 |         await page.screenshot({
  105 |           path: `screenshots/${username}-checkout-step1.png`
  106 |         });
  107 |       });
  108 | 
  109 |       /**
  110 |        * Step 5: Continue checkout
  111 |        */
  112 |       await test.step('Continue checkout', async () => {
  113 |         await cart.continueCheckout();
  114 |         logStep(`Moved to: ${page.url()}`);
  115 | 
  116 |         await page.screenshot({
  117 |           path: `screenshots/${username}-checkout-step2.png`
  118 |         });
  119 |       });
  120 | 
  121 |       /**
  122 |        * Step 6: Complete checkout
  123 |        */
  124 |       await test.step('Finish checkout', async () => {
  125 |         await cart.finishCheckout();
  126 |         logStep('Finish checkout clicked');
  127 | 
  128 |         await page.screenshot({
  129 |           path: `screenshots/${username}-checkout-complete.png`
  130 |         });
  131 |       });
  132 | 
  133 |       /**
  134 |        * Step 7: Validate checkout success
  135 |        */
  136 |       await test.step('Validate success', async () => {
  137 |         await expect(page.locator('.complete-header'))
> 138 |           .toHaveText('Thank you for your order!');
      |            ^ Error: expect(locator).toHaveText(expected) failed
  139 | 
  140 |         logStep('Checkout completed successfully');
  141 |       });
  142 | 
  143 |       /**
  144 |        * Attach artifacts to Playwright report
  145 |        */
  146 |       await test.info().attach(`${username}-flow-log`, {
  147 |         body: flowLogs.join('\n'),
  148 |         contentType: 'text/plain'
  149 |       });
  150 | 
  151 |       await test.info().attach(`${username}-network-log`, {
  152 |         body: networkErrors.length
  153 |           ? networkErrors.join('\n')
  154 |           : 'No network errors detected',
  155 |         contentType: 'text/plain'
  156 |       });
  157 | 
  158 |       await test.info().attach(`${username}-browser-log`, {
  159 |         body: browserErrors.length
  160 |           ? browserErrors.join('\n')
  161 |           : 'No browser console errors detected',
  162 |         contentType: 'text/plain'
  163 |       });
  164 | 
  165 |       /**
  166 |        * Final validation:
  167 |        * Even if checkout succeeds, no network error should occur.
  168 |        */
  169 |       expect(
  170 |         networkErrors,
  171 |         `[${username}] Network errors found: ${networkErrors.join(', ')}`
  172 |       ).toEqual([]);
  173 |     });
  174 |   }
  175 | });
```