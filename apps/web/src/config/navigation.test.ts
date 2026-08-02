import { describe, expect, it } from "vitest";

import { activeNavigationHref, navigationForAccess } from "@/config/navigation";

describe("navigation access", () => {
  it("does not expose unauthorized command destinations", () => {
    const items = navigationForAccess(
      (permission) => !permission || permission === "users.read",
    );
    expect(items.some((item) => item.href === "/users")).toBe(true);
    expect(items.some((item) => item.href === "/roles")).toBe(false);
  });

  it("uses the longest active route match", () => {
    expect(activeNavigationHref("/settings/system-overview")).toBe(
      "/settings/system-overview",
    );
    expect(activeNavigationHref("/dashboard/finance")).toBe("/dashboard");
  });
});
