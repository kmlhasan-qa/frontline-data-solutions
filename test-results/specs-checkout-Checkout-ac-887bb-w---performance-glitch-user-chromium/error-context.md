# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: specs/checkout.spec.ts >> Checkout across all users >> checkout flow - performance_glitch_user
- Location: tests/specs/checkout.spec.ts:52:9

# Error details

```
Error: [performance_glitch_user] Network errors found: 401 - https://events.backtrace.io/api/unique-events/submit?universe=UNIVERSE&token=TOKEN, 401 - https://events.backtrace.io/api/summed-events/submit?universe=UNIVERSE&token=TOKEN

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "401 - https://events.backtrace.io/api/unique-events/submit?universe=UNIVERSE&token=TOKEN",
+   "401 - https://events.backtrace.io/api/summed-events/submit?universe=UNIVERSE&token=TOKEN",
+ ]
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
      - generic [ref=e15]: "Checkout: Complete!"
    - generic [ref=e16]:
      - img "Pony Express" [ref=e17]
      - heading "Thank you for your order!" [level=2] [ref=e18]
      - generic [ref=e19]: Your order has been dispatched, and will arrive just as fast as the pony can get there!
      - button "Back Home" [ref=e20] [cursor=pointer]
  - contentinfo [ref=e21]:
    - list [ref=e22]:
      - listitem [ref=e23]:
        - link "Twitter" [ref=e24] [cursor=pointer]:
          - /url: https://twitter.com/saucelabs
      - listitem [ref=e25]:
        - link "Facebook" [ref=e26] [cursor=pointer]:
          - /url: https://www.facebook.com/saucelabs
      - listitem [ref=e27]:
        - link "LinkedIn" [ref=e28] [cursor=pointer]:
          - /url: https://www.linkedin.com/company/sauce-labs/
    - generic [ref=e29]: © 2026 Sauce Labs. All Rights Reserved. Terms of Service | Privacy Policy
```

# Test source

```ts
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
  138 |           .toHaveText('Thank you for your order!');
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
> 172 |       ).toEqual([]);
      |         ^ Error: [performance_glitch_user] Network errors found: 401 - https://events.backtrace.io/api/unique-events/submit?universe=UNIVERSE&token=TOKEN, 401 - https://events.backtrace.io/api/summed-events/submit?universe=UNIVERSE&token=TOKEN
  173 |     });
  174 |   }
  175 | });
```