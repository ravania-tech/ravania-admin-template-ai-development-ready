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
  await page.goto("/dashboard");

  await expect(page.getByText("Operational status")).toBeVisible();
  await expect(
    page.getByText("Workspace services are available."),
  ).toBeVisible();
  await expect(page.getByText("Recent security activity")).toBeVisible();
});
