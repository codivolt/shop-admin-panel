import { test, expect } from "@playwright/test";
import { mockRoutes } from "./helpers";

test.use({ storageState: undefined });

test.describe("Login", () => {
  test.beforeEach(async ({ page }) => {
    await mockRoutes(page);
  });

  test("shows login form with phone and password fields", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByText("خوش آمدید")).toBeVisible();
    await expect(page.locator('input[type="tel"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole("button", { name: /ورود به سیستم/ })).toBeVisible();
  });

  test("logs in with superadmin credentials and redirects to dashboard", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.locator('input[type="tel"]').fill("09120000000");
    await page.locator('input[type="password"]').fill("Admin@123");
    await page.getByRole("button", { name: /ورود به سیستم/ }).click();
    await expect(page).toHaveURL("/dashboard");
    await expect(page.getByText("داشبورد").first()).toBeVisible();
  });

  test("shows validation error when submitting empty form", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /ورود به سیستم/ }).click();
    await expect(page.locator("p").filter({ hasText: /required|نامعتبر|کاراکتر/ }).first()).toBeVisible({ timeout: 5000 });
  });

  test("navigates to login from dashboard logout", async ({ page }) => {
    await authenticateAndGoHelper(page, "/dashboard");
    await page.getByLabel(/خروج از حساب/).click();
    await expect(page).toHaveURL("/login");
  });
});

const authenticateAndGoHelper = async (page: any, url: string) => {
  await page.goto("/login");
  await page.evaluate((state) => {
    localStorage.setItem("token", state.token);
    localStorage.setItem("user", JSON.stringify(state.user));
  }, {
    token: "e2e-test-token",
    user: {
      id: "e2e-superadmin-id",
      email: "superadmin@shop.com",
      firstName: "سوپر",
      lastName: "مدیر",
      phone: "09120000000",
      role: "super_admin",
      permissions: [
        "products.view", "products.create", "products.update", "products.delete",
        "categories.view", "categories.create", "categories.update", "categories.delete",
        "orders.view",
      ],
    },
  });
  await page.goto(url);
};
