import {
  Activity,
  Banknote,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Gauge,
  Layers3,
  ListChecks,
  Percent,
  ReceiptText,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import {
  DashboardMetricCard,
  SectionHeading,
} from "@/features/dashboard/DashboardChrome";
import {
  AgingChart,
  ExceptionQueue,
  FinanceTrendChart,
  PipelinePanel,
  TargetTrendChart,
  TeamTable,
} from "@/features/dashboard/DashboardVisuals";
import type {
  DashboardDataset,
  DashboardFilters,
  DashboardView,
} from "@/features/dashboard/dashboard-types";

export function DashboardViewContent({
  view,
  data,
  filters,
}: {
  view: DashboardView;
  data: DashboardDataset;
  filters: DashboardFilters;
}) {
  if (view === "operations")
    return <OperationsView data={data} filters={filters} />;
  if (view === "finance") return <FinanceView data={data} filters={filters} />;
  return <OverviewView data={data} filters={filters} />;
}

function OverviewView({ data, filters }: ViewProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <SectionHeading
          description="A compact read of volume, completion, risk, and target performance."
          title="Executive signals"
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetricCard
            filters={filters}
            icon={Layers3}
            metric={data.metrics.items_total}
          />
          <DashboardMetricCard
            filters={filters}
            icon={CheckCircle2}
            metric={data.metrics.completed}
          />
          <DashboardMetricCard
            filters={filters}
            icon={CircleAlert}
            metric={data.metrics.at_risk}
          />
          <DashboardMetricCard
            filters={filters}
            icon={Gauge}
            metric={data.metrics.completion_rate}
          />
        </div>
      </section>
      <section className="space-y-4">
        <SectionHeading
          description="Targets, flow stages, and owners are presented together so a user can move from signal to action."
          title="Performance context"
        />
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(20rem,0.8fr)]">
          <TargetTrendChart data={data.trend} />
          <PipelinePanel filters={filters} stages={data.pipeline} />
        </div>
      </section>
      <section className="space-y-4">
        <SectionHeading
          description="Team comparisons and the highest-priority exceptions use the same active filter context."
          title="Ownership and action"
        />
        <div className="grid gap-4 xl:grid-cols-2">
          <TeamTable teams={data.teams} />
          <ExceptionQueue filters={filters} items={data.exceptions} />
        </div>
      </section>
    </div>
  );
}

function OperationsView({ data, filters }: ViewProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <SectionHeading
          description="Operational KPIs distinguish measured, provisional, and target-dependent values."
          title="Delivery health"
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetricCard
            filters={filters}
            icon={Activity}
            metric={data.metrics.throughput}
          />
          <DashboardMetricCard
            filters={filters}
            icon={ListChecks}
            metric={data.metrics.completed}
          />
          <DashboardMetricCard
            filters={filters}
            icon={Clock3}
            metric={data.metrics.cycle_time}
          />
          <DashboardMetricCard
            filters={filters}
            icon={ShieldCheck}
            metric={data.metrics.readiness}
          />
        </div>
      </section>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(20rem,0.8fr)]">
        <TargetTrendChart data={data.trend} />
        <PipelinePanel filters={filters} stages={data.pipeline} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <TeamTable teams={data.teams} />
        <ExceptionQueue filters={filters} items={data.exceptions} />
      </div>
    </div>
  );
}

function FinanceView({ data, filters }: ViewProps) {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <SectionHeading
          description="All monetary values are fictional and explicitly classified for safe template reuse."
          title="Financial preview"
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetricCard
            filters={filters}
            icon={ReceiptText}
            metric={data.metrics.invoiced}
          />
          <DashboardMetricCard
            filters={filters}
            icon={Banknote}
            metric={data.metrics.collected}
          />
          <DashboardMetricCard
            filters={filters}
            icon={TrendingUp}
            metric={data.metrics.outstanding}
          />
          <DashboardMetricCard
            filters={filters}
            icon={Percent}
            metric={data.metrics.gross_margin}
          />
        </div>
      </section>
      <div className="grid gap-4 xl:grid-cols-2">
        <FinanceTrendChart data={data.financeTrend} />
        <AgingChart data={data.aging} />
      </div>
      <ExceptionQueue
        filters={filters}
        items={data.exceptions.filter((item) =>
          item.context.toLowerCase().includes("finance"),
        )}
      />
    </div>
  );
}

type ViewProps = { data: DashboardDataset; filters: DashboardFilters };
