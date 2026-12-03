# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: categories.spec.ts >> Categories >> loads the categories page with table and add button
- Location: tests/e2e/categories.spec.ts:15:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('دسته‌بندی‌ها')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('دسته‌بندی‌ها') with timeout 5000ms
  - waiting for getByText('دسته‌بندی‌ها')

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
  10 | test.describe("Categories", () => {
  11 |   test.beforeEach(async ({ page }) => {
  12 |     await mockRoutes(page);
  13 |   });
  14 | 
  15 |   test("loads the categories page with table and add button", async ({
  16 |     page,
  17 |   }) => {
  18 |     await authenticateAndGo(page, "/categories");
> 19 |     await expect(page.getByText("دسته‌بندی‌ها")).toBeVisible();
     |                                                  ^ Error: expect(locator).toBeVisible() failed
  20 |     await expect(page.getByRole("button", { name: /افزودن دسته‌بندی/ })).toBeVisible();
  21 |   });
  22 | 
  23 |   test("navigates to add category page", async ({ page }) => {
  24 |     await authenticateAndGo(page, "/categories");
  25 |     await page.getByRole("button", { name: /افزودن دسته‌بندی/ }).click();
  26 |     await expect(page).toHaveURL("/categories/add");
  27 |   });
  28 | 
  29 |   test("shows empty state when no categories exist", async ({ page }) => {
  30 |     await authenticateAndGo(page, "/categories");
  31 |     await expect(page.getByText("دسته‌بندی‌ها")).toBeVisible();
  32 |   });
  33 | });
  34 | 
```