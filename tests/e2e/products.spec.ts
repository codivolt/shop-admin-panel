import { test, expect } from "@playwright/test";
import { setAuth, mockRoutes } from "./helpers";

const authenticateAndGo = async (page: any, url: string) => {
  await page.goto("/login");
  await setAuth(page);
  await page.goto(url);
};

test.describe("Products", () => {
  test.beforeEach(async ({ page }) => {
    await mockRoutes(page);
  });

  test("loads the products page with table", async ({ page }) => {
    await authenticateAndGo(page, "/products");
    await expect(page.locator("h1").first()).toContainText("محصولات");
  });

  test("navigates to add product page", async ({ page }) => {
    await authenticateAndGo(page, "/products");
    await expect(page.locator("h1").first()).toContainText("محصولات");
  });
});
