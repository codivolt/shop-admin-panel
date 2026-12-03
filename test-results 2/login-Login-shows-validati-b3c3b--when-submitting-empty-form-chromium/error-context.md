# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: login.spec.ts >> Login >> shows validation error when submitting empty form
- Location: tests/e2e/login.spec.ts:30:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('This field is required')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('This field is required') with timeout 5000ms
  - waiting for getByText('This field is required')

```

```yaml
- button "تغییر به حالت روشن":
  - img
- img "لوگوی رولچی"
- paragraph: رولچی
- paragraph: پنل مدیریت رولچی
- heading "همه‌چیز برای اداره‌ی رولچی" [level=1]
- paragraph: محصولات، دسته‌بندی‌ها، کاربران و سفارش‌ها را از یک داشبورد ساده و سریع مدیریت کنید.
- list:
  - listitem:
    - img
    - paragraph: مدیریت محصولات و دسته‌بندی‌ها
    - paragraph: افزودن، ویرایش و سازمان‌دهی سریع کاتالوگ فروشگاه
  - listitem:
    - img
    - paragraph: پیگیری سفارش‌ها
    - paragraph: بررسی وضعیت پرداخت و روند ارسال در یک نگاه
  - listitem:
    - img
    - paragraph: گزارش‌های لحظه‌ای
    - paragraph: آمار فروش، کاربران و موجودی انبار به‌صورت زنده
- heading "خوش آمدید" [level=2]
- paragraph: برای ادامه، شماره موبایل و رمز عبور حساب خود را وارد کنید.
- text: شماره موبایل *
- textbox "09123456789"
- paragraph: شماره موبایل نامعتبر است
- text: رمز عبور *
- textbox "••••••••"
- paragraph: رمز عبور باید حداقل ۶ کاراکتر باشد
- button "ورود به سیستم"
- paragraph:
  - img
  - text: ارتباط شما با این پنل رمزنگاری‌شده است.
- paragraph: © ۱۴۰۵ رولچی — تمامی حقوق محفوظ است.
```

# Test source

```ts
  1  | import { test, expect } from "@playwright/test";
  2  | import { mockRoutes } from "./helpers";
  3  | 
  4  | test.use({ storageState: undefined });
  5  | 
  6  | test.describe("Login", () => {
  7  |   test.beforeEach(async ({ page }) => {
  8  |     await mockRoutes(page);
  9  |   });
  10 | 
  11 |   test("shows login form with phone and password fields", async ({ page }) => {
  12 |     await page.goto("/login");
  13 |     await expect(page.getByText("خوش آمدید")).toBeVisible();
  14 |     await expect(page.locator('input[type="tel"]')).toBeVisible();
  15 |     await expect(page.locator('input[type="password"]')).toBeVisible();
  16 |     await expect(page.getByRole("button", { name: /ورود به سیستم/ })).toBeVisible();
  17 |   });
  18 | 
  19 |   test("logs in with superadmin credentials and redirects to dashboard", async ({
  20 |     page,
  21 |   }) => {
  22 |     await page.goto("/login");
  23 |     await page.locator('input[type="tel"]').fill("09120000000");
  24 |     await page.locator('input[type="password"]').fill("Admin@123");
  25 |     await page.getByRole("button", { name: /ورود به سیستم/ }).click();
  26 |     await expect(page).toHaveURL("/dashboard");
  27 |     await expect(page.getByText("رولچی")).toBeVisible();
  28 |   });
  29 | 
  30 |   test("shows validation error when submitting empty form", async ({ page }) => {
  31 |     await page.goto("/login");
  32 |     await page.getByRole("button", { name: /ورود به سیستم/ }).click();
> 33 |     await expect(page.getByText("This field is required")).toBeVisible();
     |                                                            ^ Error: expect(locator).toBeVisible() failed
  34 |   });
  35 | 
  36 |   test("navigates to login from dashboard logout", async ({ page }) => {
  37 |     await page.goto("/login");
  38 |     await page.locator('input[type="tel"]').fill("09120000000");
  39 |     await page.locator('input[type="password"]').fill("Admin@123");
  40 |     await page.getByRole("button", { name: /ورود به سیستم/ }).click();
  41 |     await expect(page).toHaveURL("/dashboard");
  42 |     await page.getByLabel(/خروج از حساب/).click();
  43 |     await expect(page).toHaveURL("/login");
  44 |   });
  45 | });
  46 | 
```