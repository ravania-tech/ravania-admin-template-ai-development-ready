export type DashboardView = "overview" | "operations" | "finance";

export type DashboardScenario =
  "healthy" | "at-risk" | "missing-target" | "partial-data";

export type DashboardMetricClassification =
  | "actual"
  | "final"
  | "provisional"
  | "draft"
  | "estimated"
  | "forecast"
  | "conceptual";

export type DashboardMetricTone =
  "neutral" | "success" | "warning" | "danger" | "info";

export type DashboardFilters = {
  period: string;
  scenario: DashboardScenario;
  team: string;
  region: string;
  category: string;
  resource: string;
  workflowStage: string;
  billingStage: string;
  currency: string;
};

export type DashboardMetric = {
  id: string;
  label: string;
  value: number | null;
  displayValue: string;
  comparison?: string;
  classification: DashboardMetricClassification;
  tone: DashboardMetricTone;
  definition: string;
  drilldownMetric?: string;
};

export type TrendPoint = {
  label: string;
  target: number;
  actual: number;
};

export type PipelineStage = {
  id: string;
  label: string;
  count: number;
  percent: number;
  tone: DashboardMetricTone;
  metric: string;
};

export type TeamPerformance = {
  id: string;
  team: string;
  completed: number;
  target: number;
  achievement: number;
};

export type DashboardException = {
  id: string;
  reference: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  context: string;
  age: string;
  owner: string;
  status: string;
  metric: string;
};

export type FinancePoint = {
  label: string;
  invoiced: number;
  collected: number;
  directCost: number;
};

export type AgingBucket = {
  label: string;
  current: number;
  overdue: number;
};

export type DrilldownRow = {
  id: string;
  reference: string;
  team: string;
  region: string;
  category: string;
  context: string;
  status: string;
  value: string;
  date: string;
  owner: string;
};

export type DashboardDataset = {
  meta: {
    asOf: string;
    timezone: string;
    generatedAt: string;
    freshness: string;
    coverage: string;
    warning?: string;
    demo: true;
  };
  metrics: Record<string, DashboardMetric>;
  trend: TrendPoint[];
  pipeline: PipelineStage[];
  teams: TeamPerformance[];
  exceptions: DashboardException[];
  financeTrend: FinancePoint[];
  aging: AgingBucket[];
  drilldowns: Record<string, { metric: DashboardMetric; rows: DrilldownRow[] }>;
};
