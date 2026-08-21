import { expect, test } from "@playwright/test";

test("login page uses brand-neutral enterprise auth copy", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByText("Secure workspace")).toBeVisible();
  await expect(page.getByText("Protected access")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Sign in", level: 1 }),
  ).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Password" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
});

test("admin shell avoids implementation-note copy", async ({ page }) => {
  await page.context().addCookies([
    {
      name: "admin_template_access",
      value: "test",
      domain: "127.0.0.1",
      path: "/",
    },
  ]);
  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        data: {
          user: {
            id: "test-user",
            email: "admin@example.com",
            name: "Admin User",
            status: "active",
            roles: ["super_admin"],
            permissions: [],
          },
        },
      }),
    });
  });
  await page.goto("/dashboard");

  await expect(
    page.getByRole("heading", { name: "Performance Dashboard", level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("Demo data preview")).toBeVisible();
  await expect(
    page.getByText("Every value and record is fictional"),
  ).toBeVisible();
});

test("dashboard preserves filter context through a drill-down", async ({
  page,
}) => {
  await page.context().addCookies([
    {
      name: "admin_template_access",
      value: "test",
      domain: "127.0.0.1",
      path: "/",
    },
  ]);
  await page.route("**/api/auth/me", async (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        data: {
          user: {
            id: "test-user",
            email: "admin@example.com",
            name: "Admin User",
            status: "active",
            roles: ["super_admin"],
            permissions: [],
          },
        },
      }),
    }),
  );
  await page.goto("/dashboard?scenario=at-risk&team=operations");
  await page
    .getByRole("link", { name: /Needs attention/ })
    .first()
    .click();
  await expect(page).toHaveURL(/scenario=at-risk/);
  await expect(page).toHaveURL(/team=operations/);
  await expect(
    page.getByRole("heading", { name: "Needs attention", level: 1 }),
  ).toBeVisible();
});

test("finance dashboard explains unavailable fixture sources", async ({
  page,
}) => {
  await page.context().addCookies([
    {
      name: "admin_template_access",
      value: "test",
      domain: "127.0.0.1",
      path: "/",
    },
  ]);
  await page.route("**/api/auth/me", async (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        data: {
          user: {
            id: "test-user",
            email: "admin@example.com",
            name: "Admin User",
            status: "active",
            roles: ["super_admin"],
            permissions: [],
          },
        },
      }),
    }),
  );
  await page.goto("/dashboard/finance?scenario=partial-data");
  await expect(
    page.getByText("Finance source unavailable").first(),
  ).toBeVisible();
  await expect(
    page.getByText(/intentionally unavailable/).first(),
  ).toBeVisible();
});

test("user mutation validation remains visible and focuses its modal field", async ({
  page,
}) => {
  await page.context().addCookies([
    {
      name: "admin_template_access",
      value: "test",
      domain: "127.0.0.1",
      path: "/",
    },
  ]);
  await page.route("**/api/auth/me", async (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        data: {
          user: {
            id: "test-user",
            email: "admin@example.com",
            name: "Admin User",
            status: "active",
            roles: ["super_admin"],
            permissions: [],
          },
        },
      }),
    }),
  );
  await page.route("**/api/app/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.method() === "POST" && path.endsWith("/users/provision")) {
      await route.fulfill({
        status: 422,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "validation_error",
            message: "Submitted user is invalid.",
            details: {
              issues: [
                {
                  field: "email",
                  code: "conflict",
                  message: "Email is already assigned to another user.",
                },
              ],
            },
          },
          meta: { request_id: "req-modal-validation" },
        }),
      });
      return;
    }
    if (path.endsWith("/roles")) {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          data: {
            items: [
              {
                id: "11111111-1111-4111-8111-111111111111",
                name: "administrator",
                display_name: "Administrator",
                description: "Administrative access",
                is_system: true,
                is_assignable: true,
                status: "active",
                created_at: "2026-08-21T00:00:00Z",
                updated_at: "2026-08-21T00:00:00Z",
              },
            ],
            total: 1,
            page: 1,
            page_size: 100,
          },
        }),
      });
      return;
    }
    if (path.endsWith("/users")) {
      await route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          data: { items: [], total: 0, page: 1, page_size: 20 },
        }),
      });
      return;
    }
    await route.fulfill({ status: 404, body: "not found" });
  });

  await page.goto("/users");
  await page.getByRole("button", { name: "New user" }).click();
  await page.getByLabel("Name").fill("Operations User");
  await page.getByLabel("Email").fill("existing@example.com");
  await page.getByRole("checkbox", { name: /Administrator/ }).check();
  await page.getByRole("button", { name: "Provision user" }).click();

  await expect(
    page.getByRole("heading", { name: "Provision user" }),
  ).toBeVisible();
  const issue = page.getByRole("button", {
    name: "Email is already assigned to another user.",
  });
  await expect(issue).toBeVisible();
  await issue.click();
  await expect(page.locator("#user-email")).toBeFocused();
});
