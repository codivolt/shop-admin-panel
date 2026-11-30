const AUTH_STATE = {
  token: "e2e-test-token",
  user: {
    id: "e2e-superadmin-id",
    email: "superadmin@shop.com",
    firstName: "سوپر",
    lastName: "مدیر",
    phone: "09120000000",
    role: "super_admin",
    permissions: [
      "products.view",
      "products.create",
      "products.update",
      "products.delete",
      "categories.view",
      "categories.create",
      "categories.update",
      "categories.delete",
      "categories.attributes.view",
      "categories.attributes.create",
      "categories.attributes.update",
      "categories.attributes.delete",
      "brands.view",
      "brands.create",
      "brands.update",
      "articles.view",
      "articles.create",
      "articles.update",
      "articles.delete",
      "users.view",
      "orders.view",
      "orders.update",
      "orders.delete",
      "delivery.view",
      "delivery.create",
      "delivery.update",
      "delivery.delete",
      "payments.view",
      "payments.create",
      "payments.update",
      "payments.delete",
      "notifications.view",
      "notifications.update",
    ],
  },
};

const API_BASE = "http://localhost:3000";

const setAuth = async (page: any) => {
  await page.evaluate((state) => {
    localStorage.setItem("token", state.token);
    localStorage.setItem("user", JSON.stringify(state.user));
  }, AUTH_STATE);
};

const mockRoutes = async (page: any) => {
  const mockJson = (data: any) => ({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(data),
  });

  await page.route(new RegExp(`^${API_BASE}/categories`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/products`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/orders`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/brands`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/users`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/discounts`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/notifications`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/delivery`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/payment-accounts`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/audit-logs`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/category-attributes`), (route) => {
    route.fulfill(mockJson({ data: [], total: 0, totalPages: 1 }));
  });
  await page.route(new RegExp(`^${API_BASE}/auth/me`), (route) => {
    route.fulfill(mockJson(AUTH_STATE.user));
  });
  await page.route(new RegExp(`^${API_BASE}/auth/refresh`), (route) => {
    route.fulfill(mockJson({ access_token: "e2e-test-token" }));
  });
  await page.route(new RegExp(`^${API_BASE}/auth/login`), (route) => {
    route.fulfill(mockJson({
      access_token: "e2e-test-token",
      refresh_token: "e2e-refresh-token",
      user: AUTH_STATE.user,
    }));
  });
};

export { AUTH_STATE, setAuth, mockRoutes };
