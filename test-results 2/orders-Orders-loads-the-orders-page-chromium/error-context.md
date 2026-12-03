# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: orders.spec.ts >> Orders >> loads the orders page
- Location: tests/e2e/orders.spec.ts:15:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('سفارشات')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('سفارشات') with timeout 5000ms
  - waiting for getByText('سفارشات')

```

```yaml
- text: "{\"data\":[],\"total\":0,\"totalPages\":1}"
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | import { setAuth, mockRoutes } from "./helpers";
  3  | 
  4  | const authenticateAndGo = async (page: any, url: string) => {
  5  |   await page.goto("/login");
  6  |   await setAuth(page);
  7  |   await page.goto(url);
  8  | };
  9  | 
  10 | test.describe("Orders", () => {
  11 |   test.beforeEach(async ({ page }) => {
  12 |     await mockRoutes(page);
  13 |   });
  14 | 
  15 |   test("loads the orders page", async ({ page }) => {
  16 |     await authenticateAndGo(page, "/orders");
> 17 |     await expect(page.getByText("سفارشات")).toBeVisible();
     |                                             ^ Error: expect(locator).toBeVisible() failed
  18 |   });
  19 | 
  20 |   test("navigates back to dashboard", async ({ page }) => {
  21 |     await authenticateAndGo(page, "/orders");
  22 |     await page.getByRole("link", { name: /داشبورد/ }).click();
  23 |     await expect(page).toHaveURL("/dashboard");
  24 |   });
  25 | });
  26 | 
```