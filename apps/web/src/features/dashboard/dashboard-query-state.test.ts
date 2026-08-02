import { describe, expect, it } from "vitest";

import {
  dashboardHref,
  defaultDashboardFilters,
  parseDashboardFilters,
  serializeDashboardFilters,
} from "@/features/dashboard/dashboard-query-state";

describe("dashboard query state", () => {
  it("keeps default URLs clean", () => {
    expect(serializeDashboardFilters(defaultDashboardFilters).toString()).toBe(
      "",
    );
    expect(dashboardHref("/dashboard", defaultDashboardFilters)).toBe(
      "/dashboard",
    );
  });

  it("round-trips non-default filters and normalizes invalid scenarios", () => {
    const filters = {
      ...defaultDashboardFilters,
      scenario: "at-risk" as const,
      team: "operations",
      workflowStage: "review",
    };
    expect(parseDashboardFilters(serializeDashboardFilters(filters))).toEqual(
      filters,
    );
    expect(
      parseDashboardFilters(new URLSearchParams("scenario=unknown")).scenario,
    ).toBe("healthy");
  });
});
