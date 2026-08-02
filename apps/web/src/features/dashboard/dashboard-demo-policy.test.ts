import { describe, expect, it } from "vitest";

import { dashboardDemoEnabled } from "@/features/dashboard/dashboard-demo-policy";

describe("dashboard demo policy", () => {
  it("defaults off in production and on outside production", () => {
    expect(dashboardDemoEnabled({ NODE_ENV: "production" })).toBe(false);
    expect(dashboardDemoEnabled({ NODE_ENV: "development" })).toBe(true);
  });

  it("honors an explicit setting", () => {
    expect(
      dashboardDemoEnabled({
        NODE_ENV: "production",
        DASHBOARD_DEMO_ENABLED: "true",
      }),
    ).toBe(true);
    expect(
      dashboardDemoEnabled({
        NODE_ENV: "development",
        DASHBOARD_DEMO_ENABLED: "false",
      }),
    ).toBe(false);
  });
});
