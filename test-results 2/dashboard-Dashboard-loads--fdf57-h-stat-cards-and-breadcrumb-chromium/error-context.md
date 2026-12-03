# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard.spec.ts >> Dashboard >> loads the dashboard with stat cards and breadcrumb
- Location: tests/e2e/dashboard.spec.ts:15:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('داشبورد')
Expected: visible
Error: strict mode violation: getByText('داشبورد') resolved to 2 elements:
    1) <span class="sidebar-item-label sidebar-item-label-active">داشبورد</span> aka getByRole('complementary').getByRole('link', { name: 'داشبورد' })
    2) <h1 class="header-page-title">داشبورد</h1> aka getByRole('heading', { name: 'داشبورد' })

Call log:
  - Expect "toBeVisible" getByText('داشبورد') with timeout 5000ms
  - waiting for getByText('داشبورد')

```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - complementary [ref=f1e4]:
    - link "لوگوی رولچی رولچی پنل مدیریت" [ref=f1e7] [cursor=pointer]:
      - /url: /dashboard
      - img "لوگوی رولچی" [ref=f1e9]
      - generic [ref=f1e10]:
        - generic [ref=f1e11]: رولچی
        - generic [ref=f1e12]: پنل مدیریت
    - navigation [ref=f1e13]:
      - generic [ref=f1e14]:
        - generic [ref=f1e15]:
          - generic [ref=f1e16]: منوی اصلی
          - link "داشبورد" [ref=f1e18] [cursor=pointer]:
            - /url: /dashboard
        - generic [ref=f1e26]:
          - generic [ref=f1e27]: فروشگاه
          - generic [ref=f1e28]:
            - link "محصولات" [ref=f1e29] [cursor=pointer]:
              - /url: /products
            - link "محصولات پیشنهادی" [ref=f1e34] [cursor=pointer]:
              - /url: /featured-products
            - link "دسته‌بندی‌ها" [ref=f1e39] [cursor=pointer]:
              - /url: /categories
            - link "ویژگی‌ها" [ref=f1e44] [cursor=pointer]:
              - /url: /category-attributes
            - link "برندها" [ref=f1e49] [cursor=pointer]:
              - /url: /brands
            - link "سفارشات" [ref=f1e54] [cursor=pointer]:
              - /url: /orders
            - link "گزارش فعالیت‌ها" [ref=f1e59] [cursor=pointer]:
              - /url: /audit-logs
            - link "کدهای تخفیف" [ref=f1e64] [cursor=pointer]:
              - /url: /discounts
            - link "اعلان‌ها" [ref=f1e69] [cursor=pointer]:
              - /url: /notifications
            - link "روش‌های ارسال" [ref=f1e74] [cursor=pointer]:
              - /url: /delivery
            - link "روش‌های پرداخت" [ref=f1e79] [cursor=pointer]:
              - /url: /payment-accounts
        - generic [ref=f1e84]:
          - generic [ref=f1e85]: مدیریت
          - generic [ref=f1e86]:
            - link "کاربران" [ref=f1e87] [cursor=pointer]:
              - /url: /users
            - link "رفرال" [ref=f1e92] [cursor=pointer]:
              - /url: /referral
            - link "دسترسی‌ها" [ref=f1e97] [cursor=pointer]:
              - /url: /permissions
    - generic [ref=f1e102]:
      - generic [ref=f1e103]:
        - generic [ref=f1e104]: س
        - generic [ref=f1e106]:
          - generic [ref=f1e107]: سوپر مدیر
          - generic [ref=f1e108]: کاربر سیستم
        - button "خروج از حساب" [ref=f1e109] [cursor=pointer]
      - paragraph [ref=f1e112]: نسخه ۱٫۰ · پنل مدیریت
  - generic [ref=f1e113]:
    - banner [ref=f1e114]:
      - generic [ref=f1e119]:
        - generic [ref=f1e124]:
          - heading "داشبورد" [level=1] [ref=f1e125]
          - paragraph [ref=f1e126]: نمای کلی فروشگاه
        - generic [ref=f1e128]:
          - textbox "جستجو" [ref=f1e130]:
            - /placeholder: جستجو در پنل…
          - generic: ⌘K
        - generic [ref=f1e131]: شنبه ۷ آذر
        - button "تغییر به حالت روشن" [ref=f1e135] [cursor=pointer]
        - button "اعلان‌ها" [ref=f1e139] [cursor=pointer]
        - generic [ref=f1e143]:
          - generic [ref=f1e144]: س
          - generic [ref=f1e148]:
            - generic [ref=f1e149]: سوپر مدیر
            - generic [ref=f1e150]: کاربر سیستم
        - button "خروج" [ref=f1e153] [cursor=pointer]
    - main [ref=f1e158]:
      - generic [ref=f1e159]:
        - navigation "مسیر صفحه" [ref=f1e160]:
          - link "داشبورد" [ref=f1e161] [cursor=pointer]:
            - /url: /dashboard
        - generic [ref=f1e164]:
          - generic [ref=f1e167]:
            - paragraph [ref=f1e168]: فروش کلی
            - heading "۰" [level=3] [ref=f1e169]
          - generic [ref=f1e175]:
            - paragraph [ref=f1e176]: سفارشات جدید
            - heading "۰" [level=3] [ref=f1e177]
          - generic [ref=f1e183]:
            - paragraph [ref=f1e184]: کاربران فعال
            - heading "۰" [level=3] [ref=f1e185]
          - generic [ref=f1e193]:
            - paragraph [ref=f1e194]: درآمد روزانه
            - heading "0 تومان" [level=3] [ref=f1e195]
        - generic [ref=f1e199]:
          - heading "آمار اخیر" [level=3] [ref=f1e200]
          - generic [ref=f1e201]: آمار برای نمایش موجود نیست.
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
  10 | test.describe("Dashboard", () => {
  11 |   test.beforeEach(async ({ page }) => {
  12 |     await mockRoutes(page);
  13 |   });
  14 | 
  15 |   test("loads the dashboard with stat cards and breadcrumb", async ({
  16 |     page,
  17 |   }) => {
  18 |     await authenticateAndGo(page, "/dashboard");
> 19 |     await expect(page.getByText("داشبورد")).toBeVisible();
     |                                             ^ Error: expect(locator).toBeVisible() failed
  20 |     await expect(page.getByText("فروش کلی")).toBeVisible();
  21 |     await expect(page.getByText("سفارشات جدید")).toBeVisible();
  22 |     await expect(page.getByText("کاربران فعال")).toBeVisible();
  23 |     await expect(page.getByText("درآمد روزانه")).toBeVisible();
  24 |   });
  25 | 
  26 |   test("navigates to categories from sidebar", async ({ page }) => {
  27 |     await authenticateAndGo(page, "/dashboard");
  28 |     await page.getByRole("link", { name: /دسته‌بندی‌ها/ }).click();
  29 |     await expect(page).toHaveURL("/categories");
  30 |     await expect(page.getByText("دسته‌بندی‌ها")).toBeVisible();
  31 |   });
  32 | 
  33 |   test("navigates to products from sidebar", async ({ page }) => {
  34 |     await authenticateAndGo(page, "/dashboard");
  35 |     await page.getByRole("link", { name: /محصولات$/ }).click();
  36 |     await expect(page).toHaveURL("/products");
  37 |     await expect(page.getByText("محصولات")).toBeVisible();
  38 |   });
  39 | 
  40 |   test("navigates to orders from sidebar", async ({ page }) => {
  41 |     await authenticateAndGo(page, "/dashboard");
  42 |     await page.getByRole("link", { name: /سفارشات/ }).click();
  43 |     await expect(page).toHaveURL("/orders");
  44 |     await expect(page.getByText("سفارشات")).toBeVisible();
  45 |   });
  46 | });
  47 | 
```