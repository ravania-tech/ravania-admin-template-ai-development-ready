"use client";

import { ArrowRight, CircleAlert } from "lucide-react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/atoms/Badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { EmptyState } from "@/components/molecules/EmptyState";
import { ChartViewport } from "@/components/organisms/ChartViewport";
import { dashboardHref } from "@/features/dashboard/dashboard-query-state";
import type {
  AgingBucket,
  DashboardException,
  DashboardFilters,
  FinancePoint,
  PipelineStage,
  TeamPerformance,
  TrendPoint,
} from "@/features/dashboard/dashboard-types";
import { cn } from "@/lib/utils";

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  color: "var(--foreground)",
};

export function TargetTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ChartCard
      title="Actual against target"
      description="Illustrative weekly performance; hover for point values."
    >
      <ChartViewport>
        {({ width, height }) => (
          <LineChart data={data} height={height} width={width}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
            />
            <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} width={36} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend />
            <Line
              dataKey="target"
              dot={false}
              stroke="var(--chart-3)"
              strokeDasharray="5 5"
              strokeWidth={2}
              type="monotone"
            />
            <Line
              dataKey="actual"
              stroke="var(--chart-1)"
              strokeWidth={2}
              type="monotone"
            />
          </LineChart>
        )}
      </ChartViewport>
    </ChartCard>
  );
}

export function FinanceTrendChart({ data }: { data: FinancePoint[] }) {
  if (!data.length) return <UnavailableChart />;
  return (
    <ChartCard
      title="Illustrative value flow"
      description="Invoiced, collected, and direct cost by fixture month (millions)."
    >
      <ChartViewport>
        {({ width, height }) => (
          <BarChart data={data} height={height} width={width}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
            />
            <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} width={40} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend />
            <Bar
              dataKey="invoiced"
              fill="var(--chart-1)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="collected"
              fill="var(--chart-2)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="directCost"
              fill="var(--chart-4)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        )}
      </ChartViewport>
    </ChartCard>
  );
}

export function AgingChart({ data }: { data: AgingBucket[] }) {
  if (!data.length) return <UnavailableChart />;
  return (
    <ChartCard
      title="Outstanding aging"
      description="Illustrative receivable aging by day bucket (millions)."
    >
      <ChartViewport>
        {({ width, height }) => (
          <BarChart data={data} height={height} layout="vertical" width={width}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              type="number"
            />
            <YAxis
              dataKey="label"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              type="category"
              width={58}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend />
            <Bar dataKey="current" fill="var(--chart-2)" stackId="aging" />
            <Bar
              dataKey="overdue"
              fill="var(--chart-4)"
              radius={[0, 4, 4, 0]}
              stackId="aging"
            />
          </BarChart>
        )}
      </ChartViewport>
    </ChartCard>
  );
}

export function PipelinePanel({
  stages,
  filters,
}: {
  stages: PipelineStage[];
  filters: DashboardFilters;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Workflow pipeline</CardTitle>
        <p className="text-sm text-muted-foreground">
          Stage counts expose the path from intake to completion.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {stages.map((stage) => (
          <Link
            className="group block"
            href={dashboardHref(
              `/dashboard/drilldowns/${stage.metric}`,
              filters,
            )}
            key={stage.id}
          >
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="font-medium group-hover:text-primary">
                {stage.label}
              </span>
              <span className="text-muted-foreground">{stage.count}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${stage.percent}%` }}
              />
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

export function TeamTable({ teams }: { teams: TeamPerformance[] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Team performance</CardTitle>
        <p className="text-sm text-muted-foreground">
          Fixture output compared with the configured target.
        </p>
      </CardHeader>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="bg-surface-muted text-xs text-muted-foreground uppercase">
            <tr>
              <th className="px-5 py-3 text-left" scope="col">
                Team
              </th>
              <th className="px-5 py-3 text-right" scope="col">
                Actual
              </th>
              <th className="px-5 py-3 text-right" scope="col">
                Target
              </th>
              <th className="px-5 py-3 text-right" scope="col">
                Achievement
              </th>
            </tr>
          </thead>
          <tbody>
            {teams.map((team) => (
              <tr className="border-t border-border" key={team.id}>
                <td className="px-5 py-3 font-medium">{team.team}</td>
                <td className="px-5 py-3 text-right">{team.completed}</td>
                <td className="px-5 py-3 text-right text-muted-foreground">
                  {team.target}
                </td>
                <td className="px-5 py-3 text-right">
                  <Badge tone={team.achievement >= 100 ? "success" : "warning"}>
                    {team.achievement}%
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function ExceptionQueue({
  items,
  filters,
}: {
  items: DashboardException[];
  filters: DashboardFilters;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Attention queue</CardTitle>
        <p className="text-sm text-muted-foreground">
          Prioritized exceptions that need an owner decision.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => (
          <Link
            className="flex items-start gap-3 rounded-md border border-border p-3 transition-colors hover:border-primary/35 hover:bg-primary/5"
            href={dashboardHref(
              `/dashboard/drilldowns/${item.metric}`,
              filters,
            )}
            key={item.id}
          >
            <CircleAlert
              aria-hidden
              className={cn(
                "mt-0.5 h-4 w-4 shrink-0",
                item.severity === "critical" ? "text-danger" : "text-warning",
              )}
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{item.reference}</p>
                <Badge
                  tone={item.severity === "critical" ? "danger" : "warning"}
                >
                  {item.severity}
                </Badge>
              </div>
              <p className="mt-1 text-sm">{item.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.context} · {item.owner} · {item.age}
              </p>
            </div>
            <ArrowRight
              aria-hidden
              className="mt-1 h-4 w-4 shrink-0 text-muted-foreground"
            />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>
        <div className="h-72">{children}</div>
      </CardContent>
    </Card>
  );
}

function UnavailableChart() {
  return (
    <Card className="p-5">
      <EmptyState
        className="min-h-72"
        description="The selected scenario intentionally omits this source. Connect a project adapter or change the demo scenario."
        title="Finance source unavailable"
      />
    </Card>
  );
}
