import { describe, expect, it } from "vitest";

import { getDashboardDemoData } from "@/features/dashboard/dashboard-demo-data";
import { defaultDashboardFilters } from "@/features/dashboard/dashboard-query-state";

describe("dashboard demo data", () => {
  it.each(["healthy", "at-risk"] as const)(
    "reconciles KPI values with %s drill-down rows",
    (scenario) => {
      const data = getDashboardDemoData({
        ...defaultDashboardFilters,
        scenario,
      });
      for (const metric of ["items_total", "completed", "at_risk"]) {
        expect(data.metrics[metric].value).toBe(
          data.drilldowns[metric].rows.length,
        );
      }
    },
  );

  it("withholds finance values when the source is partial", () => {
    const data = getDashboardDemoData({
      ...defaultDashboardFilters,
      scenario: "partial-data",
    });
    expect(data.metrics.invoiced.value).toBeNull();
    expect(data.financeTrend).toEqual([]);
    expect(data.meta.warning).toMatch(/unavailable/i);
  });
});
