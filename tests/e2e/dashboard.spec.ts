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
    await expect(page.getByText("فروش کلی")).toBeVisible();
    await expect(page.getByText("سفارشات جدید")).toBeVisible();
    await expect(page.getByText("کاربران فعال")).toBeVisible();
    await expect(page.getByText("درآمد روزانه")).toBeVisible();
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
