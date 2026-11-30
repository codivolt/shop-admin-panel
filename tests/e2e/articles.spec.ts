import { test, expect } from "@playwright/test";
import { setAuth, mockRoutes } from "./helpers";

const API_BASE = "http://localhost:3000";

const authenticateAndGo = async (page: any, url: string) => {
  await page.goto("/login");
  await setAuth(page);
  await page.goto(url);
};

const mockArticleRoutes = async (page: any) => {
  const mockJson = (data: any) => ({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(data),
  });

  await page.route(new RegExp(`^${API_BASE}/articles/all`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/articles/upload-image`), (route) => {
    route.fulfill(mockJson({ imageUrl: "/files/articles/cover.webp" }));
  });
  await page.route(new RegExp(`^${API_BASE}/articles`), (route) => {
    if (route.request().method() === "POST") {
      route.fulfill(
        mockJson({
          id: "a1",
          title: "عنوان تست",
          slug: "test-article",
          status: "published",
        }),
      );
      return;
    }
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
};

test.describe("Articles", () => {
  test.beforeEach(async ({ page }) => {
    await mockRoutes(page);
    await mockArticleRoutes(page);
  });

  test("loads the articles page with table and add button", async ({ page }) => {
    await authenticateAndGo(page, "/articles");
    await expect(page.locator("h1").first()).toContainText("مقالات");
    await expect(
      page.getByRole("button", { name: /افزودن مقاله/ }),
    ).toBeVisible();
  });

  test("navigates to add article page", async ({ page }) => {
    await authenticateAndGo(page, "/articles");
    await page.getByRole("button", { name: /افزودن مقاله/ }).click();
    await expect(page).toHaveURL("/articles/add");
  });

  test("creates an article and returns to the list", async ({ page }) => {
    await authenticateAndGo(page, "/articles/add");

    await page.locator('input[name="title"]').fill("عنوان تست");
    await page.locator(".tiptap").fill("متن مقاله تست");
    await page.locator('select[name="status"]').selectOption("published");

    await page.getByRole("button", { name: "ذخیره مقاله" }).click();

    await expect(page).toHaveURL(/\/articles$/);
    await expect(page.getByText("مقاله با موفقیت ایجاد شد")).toBeVisible();
  });
});