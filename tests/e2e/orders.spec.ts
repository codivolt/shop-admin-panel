import { test, expect } from "@playwright/test";
import { setAuth, mockRoutes } from "./helpers";

const authenticateAndGo = async (page: any, url: string) => {
  await page.goto("/login");
  await setAuth(page);
  await page.goto(url);
};

test.describe("Orders", () => {
  test.beforeEach(async ({ page }) => {
    await mockRoutes(page);
  });

  test("loads the orders page", async ({ page }) => {
    await authenticateAndGo(page, "/orders");
    await expect(page.locator("h1").first()).toContainText("سفارشات");
  });

  test("navigates back to dashboard", async ({ page }) => {
    await authenticateAndGo(page, "/orders");
    // Click the sidebar dashboard link specifically (first match in sidebar)
    await page.locator("aside").getByRole("link", { name: /داشبورد/ }).first().click();
    await expect(page).toHaveURL("/dashboard");
    await expect(page.locator("h1").first()).toContainText("داشبورد");
  });
});
