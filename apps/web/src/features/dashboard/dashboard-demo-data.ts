import {
  formatCurrencyCompact,
  formatNumber,
  formatPercent,
} from "@/features/dashboard/dashboard-formatters";
import type {
  DashboardDataset,
  DashboardFilters,
  DashboardMetric,
  DrilldownRow,
} from "@/features/dashboard/dashboard-types";

const option = (label: string, value: string, description?: string) => ({
  label,
  value,
  description,
});

export const dashboardFilterOptions = {
  periods: [
    option("Last 30 days", "last-30-days"),
    option("Current quarter", "current-quarter"),
    option("Year to date", "year-to-date"),
  ],
  scenarios: [
    option("Healthy", "healthy", "Targets and source coverage are complete."),
    option("At risk", "at-risk", "Attention queues and overdue work increase."),
    option(
      "Missing target",
      "missing-target",
      "Target-dependent metrics are withheld.",
    ),
    option(
      "Partial data",
      "partial-data",
      "Some finance sources are unavailable.",
    ),
  ],
  teams: [
    option("All teams", "all"),
    option("Operations", "operations"),
    option("Customer Success", "customer-success"),
    option("Finance", "finance"),
  ],
  regions: [
    option("All regions", "all"),
    option("North", "north"),
    option("Central", "central"),
    option("South", "south"),
  ],
  categories: [
    option("All categories", "all"),
    option("Category A", "category-a"),
    option("Category B", "category-b"),
    option("Category C", "category-c"),
  ],
  resources: [
    option("All work items", "all"),
    option("WORK-1001", "work-1001"),
    option("WORK-1002", "work-1002"),
    option("WORK-1003", "work-1003"),
  ],
  workflowStages: [
    option("All workflow stages", "all"),
    option("New", "new"),
    option("In progress", "in-progress"),
    option("Review", "review"),
    option("Completed", "completed"),
  ],
  billingStages: [
    option("All billing stages", "all"),
    option("Draft", "draft"),
    option("Approved", "approved"),
    option("Invoiced", "invoiced"),
    option("Paid", "paid"),
  ],
  currencies: [option("IDR", "IDR"), option("USD", "USD")],
} as const;

const rows: DrilldownRow[] = [
  row(
    "work-1001",
    "WORK-1001",
    "Operations",
    "North",
    "Category A",
    "Review",
    "At risk",
    "12 tasks",
    "02 Aug",
    "Ari",
  ),
  row(
    "work-1002",
    "WORK-1002",
    "Customer Success",
    "Central",
    "Category B",
    "Completed",
    "Reconciled",
    "9 tasks",
    "01 Aug",
    "Maya",
  ),
  row(
    "work-1003",
    "WORK-1003",
    "Finance",
    "South",
    "Category C",
    "Billing",
    "Pending",
    "IDR 84M",
    "31 Jul",
    "Raka",
  ),
  row(
    "work-1004",
    "WORK-1004",
    "Operations",
    "Central",
    "Category A",
    "In progress",
    "On track",
    "16 tasks",
    "30 Jul",
    "Nadia",
  ),
  row(
    "work-1005",
    "WORK-1005",
    "Customer Success",
    "North",
    "Category C",
    "Review",
    "At risk",
    "7 tasks",
    "29 Jul",
    "Dimas",
  ),
  row(
    "work-1006",
    "WORK-1006",
    "Finance",
    "Central",
    "Category B",
    "Completed",
    "Reconciled",
    "IDR 112M",
    "28 Jul",
    "Sari",
  ),
  row(
    "work-1007",
    "WORK-1007",
    "Operations",
    "South",
    "Category B",
    "New",
    "Pending",
    "5 tasks",
    "27 Jul",
    "Ari",
  ),
  row(
    "work-1008",
    "WORK-1008",
    "Customer Success",
    "South",
    "Category A",
    "Completed",
    "Reconciled",
    "11 tasks",
    "26 Jul",
    "Maya",
  ),
  row(
    "work-1009",
    "WORK-1009",
    "Finance",
    "North",
    "Category C",
    "Billing",
    "Overdue",
    "IDR 67M",
    "25 Jul",
    "Raka",
  ),
  row(
    "work-1010",
    "WORK-1010",
    "Operations",
    "North",
    "Category C",
    "Completed",
    "Reconciled",
    "18 tasks",
    "24 Jul",
    "Nadia",
  ),
  row(
    "work-1011",
    "WORK-1011",
    "Customer Success",
    "Central",
    "Category B",
    "In progress",
    "On track",
    "8 tasks",
    "23 Jul",
    "Dimas",
  ),
  row(
    "work-1012",
    "WORK-1012",
    "Finance",
    "South",
    "Category A",
    "Review",
    "At risk",
    "IDR 93M",
    "22 Jul",
    "Sari",
  ),
];

function row(
  id: string,
  reference: string,
  team: string,
  region: string,
  category: string,
  context: string,
  status: string,
  value: string,
  date: string,
  owner: string,
): DrilldownRow {
  return {
    id,
    reference,
    team,
    region,
    category,
    context,
    status,
    value,
    date,
    owner,
  };
}

function metric(
  id: string,
  label: string,
  value: number | null,
  displayValue: string,
  definition: string,
  options: Partial<DashboardMetric> = {},
): DashboardMetric {
  return {
    id,
    label,
    value,
    displayValue,
    definition,
    classification: "actual",
    tone: "neutral",
    ...options,
  };
}

export function getDashboardDemoData(
  filters: DashboardFilters,
): DashboardDataset {
  const filteredRows = rows.filter((item) => {
    if (filters.team !== "all" && slug(item.team) !== filters.team)
      return false;
    if (filters.region !== "all" && slug(item.region) !== filters.region)
      return false;
    if (filters.category !== "all" && slug(item.category) !== filters.category)
      return false;
    if (filters.resource !== "all" && item.id !== filters.resource)
      return false;
    return true;
  });
  const total = filteredRows.length;
  const completed = filteredRows.filter(
    (item) => item.status === "Reconciled",
  ).length;
  const baseAtRisk = filteredRows.filter((item) =>
    ["At risk", "Overdue"].includes(item.status),
  );
  const riskRows =
    filters.scenario === "at-risk"
      ? filteredRows.filter((item) => item.status !== "Reconciled")
      : baseAtRisk;
  const atRisk = riskRows.length;
  const targetAvailable = filters.scenario !== "missing-target";
  const financeAvailable = filters.scenario !== "partial-data";
  const completionRate = total ? (completed / total) * 100 : 0;
  const currency = filters.currency;

  const metrics: Record<string, DashboardMetric> = {
    items_total: metric(
      "items_total",
      "Work items",
      total,
      formatNumber(total),
      "Count of governed work items matching the active filters.",
      { comparison: "Current filter context", drilldownMetric: "items_total" },
    ),
    completed: metric(
      "completed",
      "Completed",
      completed,
      formatNumber(completed),
      "Work items with a completed and reconciled workflow state.",
      { tone: "success", drilldownMetric: "completed" },
    ),
    at_risk: metric(
      "at_risk",
      "Needs attention",
      atRisk,
      formatNumber(atRisk),
      "Open work items currently at risk or overdue.",
      { tone: atRisk > 3 ? "danger" : "warning", drilldownMetric: "at_risk" },
    ),
    completion_rate: metric(
      "completion_rate",
      "Completion rate",
      completionRate,
      formatPercent(completionRate),
      "Completed work items divided by all matching work items.",
      {
        tone: completionRate >= 70 ? "success" : "warning",
        comparison: targetAvailable ? "Target 75%" : "Target unavailable",
        classification: targetAvailable ? "actual" : "provisional",
      },
    ),
    throughput: metric(
      "throughput",
      "Weekly throughput",
      84,
      "84",
      "Work units completed during the latest fixture week.",
      { tone: "success", comparison: "+8% vs prior week" },
    ),
    overdue: metric(
      "overdue",
      "Overdue",
      atRisk,
      formatNumber(atRisk),
      "Work items beyond their illustrative service threshold.",
      { tone: atRisk > 3 ? "danger" : "warning", drilldownMetric: "at_risk" },
    ),
    cycle_time: metric(
      "cycle_time",
      "Median cycle time",
      2.8,
      "2.8 days",
      "Median elapsed time from start to completed state.",
      { classification: "provisional", comparison: "Target ≤ 3 days" },
    ),
    readiness: metric(
      "readiness",
      "Data readiness",
      92,
      "92%",
      "Share of work items with the required evidence and ownership fields.",
      { tone: "success" },
    ),
    invoiced: metric(
      "invoiced",
      "Invoiced",
      financeAvailable ? 1_280_000_000 : null,
      financeAvailable ? formatCurrencyCompact(1_280_000_000, currency) : "—",
      "Illustrative value that reached an invoiced state.",
      {
        classification: financeAvailable ? "final" : "conceptual",
        tone: "info",
      },
    ),
    collected: metric(
      "collected",
      "Collected",
      financeAvailable ? 960_000_000 : null,
      financeAvailable ? formatCurrencyCompact(960_000_000, currency) : "—",
      "Illustrative value marked as collected.",
      {
        classification: financeAvailable ? "final" : "conceptual",
        tone: "success",
      },
    ),
    outstanding: metric(
      "outstanding",
      "Outstanding",
      financeAvailable ? 320_000_000 : null,
      financeAvailable ? formatCurrencyCompact(320_000_000, currency) : "—",
      "Illustrative invoiced value that is not yet collected.",
      {
        classification: financeAvailable ? "actual" : "conceptual",
        tone: "warning",
      },
    ),
    gross_margin: metric(
      "gross_margin",
      "Illustrative margin",
      financeAvailable ? 24.6 : null,
      financeAvailable ? "24.6%" : "—",
      "Illustrative invoiced value less direct cost, divided by invoiced value.",
      {
        classification: financeAvailable ? "estimated" : "conceptual",
        tone: "info",
      },
    ),
  };

  const completedRows = filteredRows.filter(
    (item) => item.status === "Reconciled",
  );
  return {
    meta: {
      asOf: "Current-quarter fixture",
      timezone: "Asia/Jakarta",
      generatedAt: "Typed fixture v0.3.0",
      freshness: "Illustrative data",
      coverage:
        filters.scenario === "partial-data"
          ? "76% source coverage"
          : "100% fixture coverage",
      warning:
        filters.scenario === "partial-data"
          ? "Finance sources are intentionally unavailable in this scenario."
          : filters.scenario === "missing-target"
            ? "Target-dependent comparisons are intentionally withheld."
            : undefined,
      demo: true,
    },
    metrics,
    trend: [
      { label: "W1", target: 72, actual: 68 },
      {
        label: "W2",
        target: 76,
        actual: filters.scenario === "at-risk" ? 62 : 79,
      },
      {
        label: "W3",
        target: 80,
        actual: filters.scenario === "at-risk" ? 67 : 83,
      },
      {
        label: "W4",
        target: 82,
        actual: filters.scenario === "at-risk" ? 70 : 86,
      },
    ],
    pipeline: [
      {
        id: "new",
        label: "New",
        count: 24,
        percent: 100,
        tone: "neutral",
        metric: "items_total",
      },
      {
        id: "progress",
        label: "In progress",
        count: 18,
        percent: 75,
        tone: "info",
        metric: "items_total",
      },
      {
        id: "review",
        label: "Review",
        count: 13,
        percent: 54,
        tone: "warning",
        metric: "at_risk",
      },
      {
        id: "completed",
        label: "Completed",
        count: 9,
        percent: 38,
        tone: "success",
        metric: "completed",
      },
    ],
    teams: [
      {
        id: "operations",
        team: "Operations",
        completed: 86,
        target: 82,
        achievement: 105,
      },
      {
        id: "customer-success",
        team: "Customer Success",
        completed: 74,
        target: 78,
        achievement: 95,
      },
      {
        id: "finance",
        team: "Finance",
        completed: 69,
        target: 72,
        achievement: 96,
      },
    ],
    exceptions: [
      {
        id: "ex-1",
        reference: "WORK-1001",
        severity: "high",
        title: "Review exceeds threshold",
        context: "Ownership review",
        age: "2d",
        owner: "Ari",
        status: "Open",
        metric: "at_risk",
      },
      {
        id: "ex-2",
        reference: "WORK-1009",
        severity: "critical",
        title: "Collection is overdue",
        context: "Finance follow-up",
        age: "5d",
        owner: "Raka",
        status: "Escalated",
        metric: "at_risk",
      },
      {
        id: "ex-3",
        reference: "WORK-1005",
        severity: "medium",
        title: "Evidence is incomplete",
        context: "Data readiness",
        age: "1d",
        owner: "Dimas",
        status: "Assigned",
        metric: "readiness",
      },
    ],
    financeTrend: financeAvailable
      ? [
          { label: "Apr", invoiced: 280, collected: 220, directCost: 205 },
          { label: "May", invoiced: 310, collected: 245, directCost: 228 },
          { label: "Jun", invoiced: 335, collected: 260, directCost: 249 },
          { label: "Jul", invoiced: 355, collected: 275, directCost: 263 },
        ]
      : [],
    aging: financeAvailable
      ? [
          { label: "Current", current: 180, overdue: 0 },
          { label: "1–30d", current: 0, overdue: 82 },
          { label: "31–60d", current: 0, overdue: 41 },
          { label: "60d+", current: 0, overdue: 17 },
        ]
      : [],
    drilldowns: {
      items_total: { metric: metrics.items_total, rows: filteredRows },
      completed: { metric: metrics.completed, rows: completedRows },
      at_risk: { metric: metrics.at_risk, rows: riskRows },
    },
  };
}

function slug(value: string) {
  return value.toLowerCase().replaceAll(" ", "-");
}
