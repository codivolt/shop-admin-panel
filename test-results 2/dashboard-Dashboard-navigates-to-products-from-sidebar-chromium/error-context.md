# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard.spec.ts >> Dashboard >> navigates to products from sidebar
- Location: tests/e2e/dashboard.spec.ts:33:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('محصولات')
Expected: visible
Error: strict mode violation: getByText('محصولات') resolved to 8 elements:
    1) <span class="sidebar-item-label sidebar-item-label-active">محصولات</span> aka getByRole('link', { name: 'محصولات', exact: true })
    2) <span class="sidebar-item-label ">محصولات پیشنهادی</span> aka getByRole('link', { name: 'محصولات پیشنهادی' })
    3) <h1 class="header-page-title">محصولات</h1> aka getByRole('banner').getByRole('heading', { name: 'محصولات' })
    4) <p class="header-page-subtitle">مدیریت کاتالوگ محصولات</p> aka getByText('مدیریت کاتالوگ محصولات')
    5) <span aria-current="page" class="truncate text-xs font-semibold text-fg">محصولات</span> aka getByRole('navigation', { name: 'مسیر صفحه' }).getByText('محصولات')
    6) <h1 class="font-display truncate text-xl tracking-tight text-fg md:text-2xl">محصولات</h1> aka getByRole('main').getByRole('heading', { name: 'محصولات' })
    7) <p class="mt-1 text-sm text-muted">کاتالوگ محصولات فروشگاه را مدیریت کنید؛ قیمت، موج…</p> aka getByText('کاتالوگ محصولات فروشگاه را مدیریت کنید؛ قیمت، موجودی و وضعیت نمایش هر محصول')
    8) <p class="truncate text-xs font-medium uppercase tracking-wider text-muted">کل محصولات</p> aka getByText('کل محصولات')

Call log:
  - Expect "toBeVisible" getByText('محصولات') with timeout 5000ms
  - waiting for getByText('محصولات')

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
            - link "محصولات" [active] [ref=f1e26] [cursor=pointer]:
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
          - heading "محصولات" [level=1] [ref=f1e125]
          - paragraph [ref=f1e126]: مدیریت کاتالوگ محصولات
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
            - generic [ref=f1e167]: محصولات
          - generic [ref=f1e168]:
            - generic [ref=f1e169]:
              - heading "محصولات" [level=1] [ref=f1e170]
              - paragraph [ref=f1e171]: کاتالوگ محصولات فروشگاه را مدیریت کنید؛ قیمت، موجودی و وضعیت نمایش هر محصول.
            - button "افزودن محصول" [ref=f1e173] [cursor=pointer]
        - generic [ref=f1e177]:
          - generic [ref=f1e180]:
            - paragraph [ref=f1e181]: کل محصولات
            - heading "۰" [level=3] [ref=f1e182]
            - paragraph [ref=f1e183]: در همه صفحات
          - generic [ref=f1e189]:
            - paragraph [ref=f1e190]: فعال
            - heading "۰" [level=3] [ref=f1e191]
            - paragraph [ref=f1e192]: در صفحه جاری
          - generic [ref=f1e198]:
            - paragraph [ref=f1e199]: کم‌موجود / ناموجود
            - heading "۰" [level=3] [ref=f1e200]
            - paragraph [ref=f1e201]: موجودی ۵ یا کمتر در این صفحه
        - generic [ref=f1e205]:
          - generic [ref=f1e206]:
            - textbox "جستجوی نام یا نامک محصول…" [ref=f1e208]
            - generic [ref=f1e209]:
              - generic [ref=f1e210]: ۰ مورد
              - button "۱۰ مورد" [ref=f1e212] [cursor=pointer]
          - table [ref=f1e218]:
            - rowgroup [ref=f1e219]:
              - row [ref=f1e220]:
                - columnheader "محصول" [ref=f1e221]
                - columnheader "قیمت" [ref=f1e222]
                - columnheader "موجودی" [ref=f1e223]
                - columnheader "وضعیت" [ref=f1e224]
                - columnheader "عملیات" [ref=f1e225]
            - rowgroup [ref=f1e226]:
              - row [ref=f1e227]:
                - cell [ref=f1e228]
              - row [ref=f1e234]:
                - cell [ref=f1e235]
              - row [ref=f1e241]:
                - cell [ref=f1e242]
              - row [ref=f1e248]:
                - cell [ref=f1e249]
              - row [ref=f1e255]:
                - cell [ref=f1e256]
              - row [ref=f1e262]:
                - cell [ref=f1e263]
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
> 37 |     await expect(page.getByText("محصولات")).toBeVisible();
     |                                             ^ Error: expect(locator).toBeVisible() failed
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