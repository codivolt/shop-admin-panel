# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard.spec.ts >> Dashboard >> navigates to categories from sidebar
- Location: tests/e2e/dashboard.spec.ts:26:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('دسته‌بندی‌ها')
Expected: visible
Error: strict mode violation: getByText('دسته‌بندی‌ها') resolved to 5 elements:
    1) <span class="sidebar-item-label sidebar-item-label-active">دسته‌بندی‌ها</span> aka getByRole('link', { name: 'دسته‌بندی‌ها' })
    2) <h1 class="header-page-title">دسته‌بندی‌ها</h1> aka getByRole('banner').getByRole('heading', { name: 'دسته‌بندی‌ها' })
    3) <span aria-current="page" class="truncate text-xs font-semibold text-fg">دسته‌بندی‌ها</span> aka getByRole('navigation', { name: 'مسیر صفحه' }).getByText('دسته‌بندی‌ها')
    4) <h1 class="font-display truncate text-xl tracking-tight text-fg md:text-2xl">دسته‌بندی‌ها</h1> aka getByRole('main').getByRole('heading', { name: 'دسته‌بندی‌ها' })
    5) <p class="truncate text-xs font-medium uppercase tracking-wider text-muted">کل دسته‌بندی‌ها</p> aka getByText('کل دسته‌بندی‌ها')

Call log:
  - Expect "toBeVisible" getByText('دسته‌بندی‌ها') with timeout 5000ms
  - waiting for getByText('دسته‌بندی‌ها')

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
            - link "دسته‌بندی‌ها" [active] [ref=f1e36] [cursor=pointer]:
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
          - heading "دسته‌بندی‌ها" [level=1] [ref=f1e125]
          - paragraph [ref=f1e126]: ساختار درختی دسته‌ها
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
            - generic [ref=f1e167]: دسته‌بندی‌ها
          - generic [ref=f1e168]:
            - generic [ref=f1e169]:
              - heading "دسته‌بندی‌ها" [level=1] [ref=f1e170]
              - paragraph [ref=f1e171]: ساختار درختی دسته‌ها را مدیریت کنید؛ هر دسته می‌تواند ویژگی‌های اختصاصی داشته باشد.
            - button "افزودن دسته‌بندی" [ref=f1e173] [cursor=pointer]
        - generic [ref=f1e177]:
          - generic [ref=f1e180]:
            - paragraph [ref=f1e181]: کل دسته‌بندی‌ها
            - heading "۲" [level=3] [ref=f1e182]
            - paragraph [ref=f1e183]: در همه صفحات
          - generic [ref=f1e189]:
            - paragraph [ref=f1e190]: فعال
            - heading "۲" [level=3] [ref=f1e191]
            - paragraph [ref=f1e192]: در صفحه جاری
          - generic [ref=f1e198]:
            - paragraph [ref=f1e199]: غیرفعال
            - heading "۰" [level=3] [ref=f1e200]
            - paragraph [ref=f1e201]: در صفحه جاری
        - generic [ref=f1e205]:
          - generic [ref=f1e206]:
            - textbox "جستجوی دسته‌بندی…" [ref=f1e208]
            - generic [ref=f1e209]:
              - generic [ref=f1e210]: ۲ مورد
              - button "۱۰ مورد" [ref=f1e212] [cursor=pointer]
          - table [ref=f1e218]:
            - rowgroup [ref=f1e219]:
              - row [ref=f1e220]:
                - columnheader "نام دسته‌بندی" [ref=f1e221]
                - columnheader "نامک (Slug)" [ref=f1e222]
                - columnheader "توضیحات" [ref=f1e223]
                - columnheader "وضعیت" [ref=f1e224]
                - columnheader "عملیات" [ref=f1e225]
            - rowgroup [ref=f1e226]:
              - row [ref=f1e227]:
                - cell "jjj" [ref=f1e228]
                - cell [ref=f1e235]:
                  - code [ref=f1e236]: jjj
                - cell "kkk" [ref=f1e237]
                - cell "فعال" [ref=f1e239]
                - cell [ref=f1e242]:
                  - generic [ref=f1e243]:
                    - link "ویرایش jjj" [ref=f1e244] [cursor=pointer]:
                      - /url: /categories/f1c0b79e-cd60-46fe-a405-697e9d3f59c9/edit
                    - button "حذف jjj" [ref=f1e247] [cursor=pointer]
              - row [ref=f1e250]:
                - cell "توتون" [ref=f1e251]
                - cell [ref=f1e258]:
                  - code [ref=f1e259]: توتون
                - cell "ندارد" [ref=f1e260]
                - cell "فعال" [ref=f1e262]
                - cell [ref=f1e265]:
                  - generic [ref=f1e266]:
                    - link "ویرایش توتون" [ref=f1e267] [cursor=pointer]:
                      - /url: /categories/48cdf400-1ad0-454e-a123-1566f29f9ece/edit
                    - button "حذف توتون" [ref=f1e270] [cursor=pointer]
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
> 30 |     await expect(page.getByText("دسته‌بندی‌ها")).toBeVisible();
     |                                                  ^ Error: expect(locator).toBeVisible() failed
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