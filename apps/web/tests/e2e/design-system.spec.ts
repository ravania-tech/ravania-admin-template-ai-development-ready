import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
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
});

const routes = [
  ["/design-system", "Design System"],
  ["/design-system/base-ui", "Base UI"],
  ["/design-system/forms", "Forms"],
  ["/design-system/modals", "Modals"],
  ["/design-system/data-display", "Data Display"],
  ["/design-system/overlays", "Overlays"],
  ["/design-system/page-sections", "Page Sections"],
  ["/design-system/application-patterns", "Application Patterns"],
  ["/design-system/tables", "Tables"],
  ["/design-system/charts", "Charts"],
  ["/design-system/navigation", "Navigation"],
  ["/design-system/feedback", "Feedback"],
  ["/design-system/templates", "Templates"],
  ["/design-system/usage", "Usage Rules"],
] as const;

for (const [route, heading] of routes) {
  test(`${route} renders`, async ({ page }) => {
    await page.goto(route);
    await expect(
      page.getByRole("heading", { name: heading, level: 1 }),
    ).toBeVisible();
  });
}

test("base UI interactions are operable", async ({ page }) => {
  await page.goto("/design-system/base-ui");
  await page.getByRole("button", { name: "What is included?" }).click();
  await expect(page.getByText("Admin-ready primitives")).toBeVisible();
  await page.getByRole("button", { name: "Menu" }).first().click();
  await expect(page.getByText("Export")).toBeVisible();
});

test("UI kit is reachable from the dashboard", async ({ page }) => {
  await page.goto("/dashboard");
  const menuButton = page.getByRole("button", { name: "Open sidebar" });
  if (await menuButton.isVisible()) {
    await menuButton.click();
  }
  await page.getByRole("link", { name: "UI Kit" }).click();
  await expect(
    page.getByRole("heading", { name: "Design System", level: 1 }),
  ).toBeVisible();
});

test("modal catalog interactions are operable", async ({ page }) => {
  await page.goto("/design-system/modals");

  await page.getByRole("button", { name: "Open basic modal" }).click();
  await expect(
    page.getByRole("heading", { name: "Basic modal" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();

  await page.getByRole("button", { name: "Delete record" }).click();
  await expect(
    page.getByRole("heading", { name: "Delete record?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
});

test("overlay catalog interactions are operable", async ({ page }) => {
  await page.goto("/design-system/overlays");

  await page.getByRole("button", { name: "Open details sheet" }).click();
  await expect(
    page.getByRole("heading", { name: "Details sheet" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close panel" }).click();

  await page.getByRole("button", { name: "Open command menu" }).click();
  await expect(
    page.getByRole("heading", { name: "Command menu" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
});

test("adaptive selections stay usable on narrow viewports", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/design-system/forms");
  await expect(
    page.locator('input[aria-label="Select option"][required]'),
  ).toHaveAttribute("type", "text");
  await page.getByRole("combobox", { name: "Remote record" }).click();
  await expect(
    page.getByText("Hydrated selected record with a long descriptive label"),
  ).toBeVisible();
  const popover = page.locator("[data-radix-popper-content-wrapper]").last();
  const box = await popover.boundingBox();
  expect(box).not.toBeNull();
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
});

test("validation summaries focus their target fields", async ({ page }) => {
  await page.goto("/design-system/feedback");
  await page
    .getByRole("button", { name: "Enter a valid email address." })
    .click();
  await expect(page.locator("#catalog-email")).toBeFocused();
});

test("invalid exact decimals block untouched form submission", async ({
  page,
}) => {
  await page.goto("/design-system/forms");
  const input = page.getByLabel("Initially invalid exact decimal");
  expect(
    await input.evaluate(
      (element) => !(element as HTMLInputElement).validity.valid,
    ),
  ).toBe(true);
  await page
    .getByRole("button", { name: "Submit invalid decimal example" })
    .click();
  await expect(page.getByText("Invalid decimal form submitted")).toHaveCount(0);
});

test("design system overview has no critical accessibility violations", async ({
  page,
}) => {
  await page.goto("/design-system");
  const results = await new AxeBuilder({ page })
    .disableRules(["color-contrast"])
    .analyze();

  expect(
    results.violations.filter((item) => item.impact === "critical"),
  ).toEqual([]);
});
