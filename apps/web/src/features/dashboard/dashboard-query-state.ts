import type {
  DashboardFilters,
  DashboardScenario,
} from "@/features/dashboard/dashboard-types";

export const defaultDashboardFilters: DashboardFilters = {
  period: "current-quarter",
  scenario: "healthy",
  team: "all",
  region: "all",
  category: "all",
  resource: "all",
  workflowStage: "all",
  billingStage: "all",
  currency: "IDR",
};

const scenarios = new Set<DashboardScenario>([
  "healthy",
  "at-risk",
  "missing-target",
  "partial-data",
]);

export function parseDashboardFilters(
  params: URLSearchParams,
): DashboardFilters {
  const scenario = params.get("scenario") as DashboardScenario | null;
  return {
    period: params.get("period") || defaultDashboardFilters.period,
    scenario:
      scenario && scenarios.has(scenario)
        ? scenario
        : defaultDashboardFilters.scenario,
    team: params.get("team") || defaultDashboardFilters.team,
    region: params.get("region") || defaultDashboardFilters.region,
    category: params.get("category") || defaultDashboardFilters.category,
    resource: params.get("resource") || defaultDashboardFilters.resource,
    workflowStage:
      params.get("workflow_stage") || defaultDashboardFilters.workflowStage,
    billingStage:
      params.get("billing_stage") || defaultDashboardFilters.billingStage,
    currency: params.get("currency") || defaultDashboardFilters.currency,
  };
}

export function serializeDashboardFilters(filters: DashboardFilters) {
  const params = new URLSearchParams();
  const entries: Array<[string, string, string]> = [
    ["period", filters.period, defaultDashboardFilters.period],
    ["scenario", filters.scenario, defaultDashboardFilters.scenario],
    ["team", filters.team, defaultDashboardFilters.team],
    ["region", filters.region, defaultDashboardFilters.region],
    ["category", filters.category, defaultDashboardFilters.category],
    ["resource", filters.resource, defaultDashboardFilters.resource],
    [
      "workflow_stage",
      filters.workflowStage,
      defaultDashboardFilters.workflowStage,
    ],
    [
      "billing_stage",
      filters.billingStage,
      defaultDashboardFilters.billingStage,
    ],
    ["currency", filters.currency, defaultDashboardFilters.currency],
  ];
  for (const [key, value, defaultValue] of entries) {
    if (value && value !== defaultValue) params.set(key, value);
  }
  return params;
}

export function dashboardHref(path: string, filters: DashboardFilters) {
  const query = serializeDashboardFilters(filters).toString();
  return query ? `${path}?${query}` : path;
}
