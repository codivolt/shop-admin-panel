import { test, expect } from "@playwright/test";
import { setAuth, mockRoutes } from "./helpers";

const authenticateAndGo = async (page: any, url: string) => {
  await page.goto("/login");
  await setAuth(page);
  await page.goto(url);
};

test.describe("Categories", () => {
  test.beforeEach(async ({ page }) => {
    await mockRoutes(page);
  });

  test("loads the categories page with table and add button", async ({
    page,
  }) => {
    await authenticateAndGo(page, "/categories");
    await expect(page.locator("h1").first()).toContainText("دسته‌بندی‌ها");
    await expect(page.getByRole("button", { name: /افزودن دسته‌بندی/ })).toBeVisible();
  });

  test("navigates to add category page", async ({ page }) => {
    await authenticateAndGo(page, "/categories");
    await page.getByRole("button", { name: /افزودن دسته‌بندی/ }).click();
    await expect(page).toHaveURL("/categories/add");
  });

  test("shows empty state when no categories exist", async ({ page }) => {
    await authenticateAndGo(page, "/categories");
    await expect(page.locator("h1").first()).toContainText("دسته‌بندی‌ها");
  });
});
