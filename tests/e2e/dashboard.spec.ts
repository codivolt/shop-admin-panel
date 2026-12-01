import { test, expect } from "@playwright/test";
import { setAuth, mockRoutes } from "./helpers";

const authenticateAndGo = async (page: any, url: string) => {
  await page.goto("/login");
  await setAuth(page);
  await page.goto(url);
};

test.describe("Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await mockRoutes(page);
  });

  test("loads the dashboard with stat cards and breadcrumb", async ({
    page,
  }) => {
    await authenticateAndGo(page, "/dashboard");
    await expect(page.locator("h1").first()).toContainText("داشبورد");
    await expect(page.getByText("تعداد فروش")).toBeVisible();
    await expect(page.getByText("مبلغ فروش")).toBeVisible();
    await expect(page.getByText("تعداد سفارش")).toBeVisible();
    await expect(page.getByText("میانگین ارزش سفارش")).toBeVisible();
    await expect(page.getByTestId("sales-chart")).toBeVisible();
    await expect(page.getByTestId("best-sellers-chart")).toBeVisible();
    await expect(page.getByTestId("status-chart")).toBeVisible();
    await expect(page.getByText("محصول تست")).toBeVisible();
  });

  test("navigates to categories from sidebar", async ({ page }) => {
    await authenticateAndGo(page, "/dashboard");
    await Promise.all([
      page.waitForURL("/categories"),
      page.getByRole("link", { name: /دسته‌بندی‌ها/ }).click(),
    ]);
    await expect(page.locator("h1").first()).toContainText("دسته‌بندی‌ها");
  });

  test("navigates to products from sidebar", async ({ page }) => {
    await authenticateAndGo(page, "/dashboard");
    await Promise.all([
      page.waitForURL("/products"),
      page.getByRole("link", { name: /محصولات$/ }).click(),
    ]);
    await expect(page.locator("h1").first()).toContainText("محصولات");
  });

  test("navigates to orders from sidebar", async ({ page }) => {
    await authenticateAndGo(page, "/dashboard");
    await Promise.all([
      page.waitForURL("/orders"),
      page.getByRole("link", { name: /سفارشات/ }).click(),
    ]);
    await expect(page.locator("h1").first()).toContainText("سفارشات");
  });
});
