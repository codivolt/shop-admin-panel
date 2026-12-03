# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard.spec.ts >> Dashboard >> navigates to orders from sidebar
- Location: tests/e2e/dashboard.spec.ts:40:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('سفارشات')
Expected: visible
Error: strict mode violation: getByText('سفارشات') resolved to 4 elements:
    1) <span class="sidebar-item-label sidebar-item-label-active">سفارشات</span> aka getByRole('link', { name: 'سفارشات' })
    2) <h1 class="header-page-title">سفارشات</h1> aka getByRole('banner').getByRole('heading', { name: 'سفارشات' })
    3) <span aria-current="page" class="truncate text-xs font-semibold text-fg">سفارشات</span> aka getByRole('navigation', { name: 'مسیر صفحه' }).getByText('سفارشات')
    4) <h1 class="font-display truncate text-xl tracking-tight text-fg md:text-2xl">سفارشات</h1> aka getByRole('main').getByRole('heading', { name: 'سفارشات' })

Call log:
  - Expect "toBeVisible" getByText('سفارشات') with timeout 5000ms
  - waiting for getByText('سفارشات')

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
        - generic [ref=f1e23]:
          - generic [ref=f1e24]: فروشگاه
          - generic [ref=f1e25]:
            - link "محصولات" [ref=f1e26] [cursor=pointer]:
              - /url: /products
            - link "محصولات پیشنهادی" [ref=f1e31] [cursor=pointer]:
              - /url: /featured-products
            - link "دسته‌بندی‌ها" [ref=f1e36] [cursor=pointer]:
              - /url: /categories
            - link "ویژگی‌ها" [ref=f1e41] [cursor=pointer]:
              - /url: /category-attributes
            - link "برندها" [ref=f1e46] [cursor=pointer]:
              - /url: /brands
            - link "سفارشات" [active] [ref=f1e51] [cursor=pointer]:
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
          - heading "سفارشات" [level=1] [ref=f1e125]
          - paragraph [ref=f1e126]: پیگیری سفارش‌ها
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
        - generic [ref=f1e160]:
          - navigation "مسیر صفحه" [ref=f1e161]:
            - link "داشبورد" [ref=f1e162] [cursor=pointer]:
              - /url: /dashboard
            - generic [ref=f1e167]: سفارشات
          - generic [ref=f1e168]:
            - generic [ref=f1e169]:
              - heading "سفارشات" [level=1] [ref=f1e170]
              - paragraph [ref=f1e171]: سفارش‌های ثبت‌شده را بررسی کنید و وضعیت پردازش و پرداخت آن‌ها را به‌روز کنید.
            - button "به‌روزرسانی" [ref=f1e173] [cursor=pointer]
        - generic [ref=f1e175]:
          - generic [ref=f1e178]:
            - paragraph [ref=f1e179]: کل سفارش‌ها
            - heading "۰" [level=3] [ref=f1e180]
            - paragraph [ref=f1e181]: در همه صفحات
          - generic [ref=f1e187]:
            - paragraph [ref=f1e188]: در انتظار
            - heading "۰" [level=3] [ref=f1e189]
            - paragraph [ref=f1e190]: در صفحه جاری
          - generic [ref=f1e197]:
            - paragraph [ref=f1e198]: پرداخت‌شده
            - heading "۰" [level=3] [ref=f1e199]
            - paragraph [ref=f1e200]: در صفحه جاری
        - generic [ref=f1e204]:
          - generic [ref=f1e206]:
            - generic [ref=f1e207]: جستجو
            - textbox "شماره سفارش، کد سفارش، نام یا شماره موبایل مشتری" [ref=f1e208]
          - generic [ref=f1e209]:
            - generic [ref=f1e210]: وضعیت سفارش
            - combobox [ref=f1e211] [cursor=pointer]:
              - generic [ref=f1e212]: همه وضعیت‌ها
          - generic [ref=f1e215]:
            - generic [ref=f1e216]: وضعیت پرداخت
            - combobox [ref=f1e217] [cursor=pointer]:
              - generic [ref=f1e218]: همه پرداخت‌ها
          - generic [ref=f1e221]:
            - button "پاک کردن فیلترها" [disabled]
        - generic [ref=f1e222]:
          - generic [ref=f1e224]:
            - generic [ref=f1e225]: ۰ مورد
            - button "۱۰ مورد" [ref=f1e227] [cursor=pointer]
          - table [ref=f1e233]:
            - rowgroup [ref=f1e234]:
              - row [ref=f1e235]:
                - columnheader "سفارش" [ref=f1e236]
                - columnheader "مشتری" [ref=f1e237]
                - columnheader "اقلام" [ref=f1e238]
                - columnheader "مبلغ کل" [ref=f1e239]
                - columnheader "وضعیت سفارش" [ref=f1e240]
                - columnheader "پرداخت" [ref=f1e241]
                - columnheader "عملیات" [ref=f1e242]
            - rowgroup [ref=f1e243]:
              - row [ref=f1e244]:
                - cell [ref=f1e245]
              - row [ref=f1e251]:
                - cell [ref=f1e252]
              - row [ref=f1e258]:
                - cell [ref=f1e259]
              - row [ref=f1e265]:
                - cell [ref=f1e266]
              - row [ref=f1e272]:
                - cell [ref=f1e273]
              - row [ref=f1e279]:
                - cell [ref=f1e280]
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
  19 |     await expect(page.getByText("داشبورد")).toBeVisible();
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
> 44 |     await expect(page.getByText("سفارشات")).toBeVisible();
     |                                             ^ Error: expect(locator).toBeVisible() failed
  45 |   });
  46 | });
  47 | 
```