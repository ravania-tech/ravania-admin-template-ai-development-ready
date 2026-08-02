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
