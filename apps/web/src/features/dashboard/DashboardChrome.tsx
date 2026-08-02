"use client";

import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  ChevronDown,
  Clock3,
  Filter,
  Info,
  LayoutDashboard,
  RotateCcw,
  Sparkles,
  WalletCards,
} from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Button, IconButton } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/molecules/Collapsible";
import { PageHeader } from "@/components/molecules/PageHeader";
import { SearchSelect } from "@/components/molecules/SearchSelect";
import { dashboardFilterOptions } from "@/features/dashboard/dashboard-demo-data";
import {
  dashboardHref,
  defaultDashboardFilters,
} from "@/features/dashboard/dashboard-query-state";
import type {
  DashboardDataset,
  DashboardFilters,
  DashboardMetric,
  DashboardView,
} from "@/features/dashboard/dashboard-types";
import { cn } from "@/lib/utils";

const views: Array<{
  id: DashboardView;
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: "overview",
    label: "Executive Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "operations",
    label: "Operations",
    href: "/dashboard/operations",
    icon: BarChart3,
  },
  {
    id: "finance",
    label: "Finance",
    href: "/dashboard/finance",
    icon: WalletCards,
  },
];

export function DashboardHeader({
  view,
  filters,
  meta,
}: {
  view: DashboardView;
  filters: DashboardFilters;
  meta: DashboardDataset["meta"];
}) {
  const periodLabel =
    dashboardFilterOptions.periods.find((item) => item.value === filters.period)
      ?.label ?? filters.period;

  return (
    <div className="space-y-4">
      <PageHeader
        description="A reusable decision-support preview with traceable metrics, filters, and drill-down behavior."
        eyebrow="Performance workspace"
        meta={
          <>
            <Badge tone="primary">
              <CalendarDays aria-hidden className="mr-1 h-3.5 w-3.5" />
              {periodLabel}
            </Badge>
            <Badge tone="neutral">
              <Clock3 aria-hidden className="mr-1 h-3.5 w-3.5" />
              {meta.asOf}
            </Badge>
            <Badge tone="neutral">{meta.timezone}</Badge>
          </>
        }
        title="Performance Dashboard"
      />
      <div
        className="flex flex-col gap-3 rounded-lg border border-info/25 bg-info/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        role="status"
      >
        <div className="flex min-w-0 gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-info/10 text-info">
            <Sparkles aria-hidden className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Demo data preview
            </p>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              Every value and record is fictional and must be replaced by a
              project data adapter.
            </p>
          </div>
        </div>
        <Badge
          className="self-start whitespace-nowrap sm:self-auto"
          tone="info"
        >
          Typed fixture
        </Badge>
      </div>
      <nav aria-label="Dashboard views" className="overflow-x-auto">
        <div className="inline-flex min-w-max items-center gap-1 rounded-lg border border-border bg-surface p-1 shadow-sm">
          {views.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                aria-current={view === item.id ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors",
                  view === item.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-primary/5 hover:text-primary",
                )}
                href={dashboardHref(item.href, filters)}
                key={item.id}
              >
                <Icon aria-hidden className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function DashboardFilterBar({
  filters,
  onChange,
  onReset,
}: {
  filters: DashboardFilters;
  onChange: (key: keyof DashboardFilters, value: string) => void;
  onReset: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const activeCount = Object.entries(filters).filter(
    ([key, value]) =>
      value !== defaultDashboardFilters[key as keyof DashboardFilters],
  ).length;

  return (
    <Card className="sticky top-16 z-20 border-border-strong bg-surface/95 p-4 shadow-sm backdrop-blur">
      <Collapsible onOpenChange={setExpanded} open={expanded}>
        <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-[10rem_12rem_minmax(12rem,1fr)_minmax(12rem,1fr)_auto] 2xl:items-end">
          <FilterField label="Period">
            <SearchSelect
              onValueChange={(value) => onChange("period", value)}
              options={[...dashboardFilterOptions.periods]}
              value={filters.period}
            />
          </FilterField>
          <FilterField label="Demo scenario">
            <SearchSelect
              onValueChange={(value) => onChange("scenario", value)}
              options={[...dashboardFilterOptions.scenarios]}
              value={filters.scenario}
            />
          </FilterField>
          <FilterField label="Team">
            <SearchSelect
              onValueChange={(value) => onChange("team", value)}
              options={[...dashboardFilterOptions.teams]}
              value={filters.team}
            />
          </FilterField>
          <FilterField label="Region">
            <SearchSelect
              onValueChange={(value) => onChange("region", value)}
              options={[...dashboardFilterOptions.regions]}
              value={filters.region}
            />
          </FilterField>
          <div className="flex items-center gap-2">
            <CollapsibleTrigger asChild>
              <Button className="flex-1" variant="secondary">
                <Filter aria-hidden className="h-4 w-4" />
                More
                {activeCount ? (
                  <Badge tone="primary">{activeCount}</Badge>
                ) : null}
                <ChevronDown
                  aria-hidden
                  className={cn(
                    "h-4 w-4 transition-transform",
                    expanded && "rotate-180",
                  )}
                />
              </Button>
            </CollapsibleTrigger>
            <IconButton
              icon={<RotateCcw aria-hidden className="h-4 w-4" />}
              label="Reset dashboard filters"
              onClick={onReset}
              variant="secondary"
            />
          </div>
        </div>
        <CollapsibleContent>
          <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 xl:grid-cols-5">
            <FilterField label="Category">
              <SearchSelect
                options={[...dashboardFilterOptions.categories]}
                value={filters.category}
                onValueChange={(value) => onChange("category", value)}
              />
            </FilterField>
            <FilterField label="Work item">
              <SearchSelect
                options={[...dashboardFilterOptions.resources]}
                value={filters.resource}
                onValueChange={(value) => onChange("resource", value)}
              />
            </FilterField>
            <FilterField label="Workflow stage">
              <SearchSelect
                options={[...dashboardFilterOptions.workflowStages]}
                value={filters.workflowStage}
                onValueChange={(value) => onChange("workflowStage", value)}
              />
            </FilterField>
            <FilterField label="Billing stage">
              <SearchSelect
                options={[...dashboardFilterOptions.billingStages]}
                value={filters.billingStage}
                onValueChange={(value) => onChange("billingStage", value)}
              />
            </FilterField>
            <FilterField label="Currency">
              <SearchSelect
                options={[...dashboardFilterOptions.currencies]}
                value={filters.currency}
                onValueChange={(value) => onChange("currency", value)}
              />
            </FilterField>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
      {label}
      {children}
    </label>
  );
}

export function DataCoverageBar({ meta }: { meta: DashboardDataset["meta"] }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface-muted px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2">
        {meta.warning ? (
          <AlertTriangle
            aria-hidden
            className="mt-0.5 h-4 w-4 shrink-0 text-warning"
          />
        ) : (
          <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-info" />
        )}
        <div>
          <p className="text-sm font-semibold">{meta.coverage}</p>
          <p className="text-xs leading-5 text-muted-foreground">
            {meta.warning ?? `${meta.freshness} · ${meta.generatedAt}`}
          </p>
        </div>
      </div>
      <Badge tone={meta.warning ? "warning" : "success"}>
        {meta.warning ? "Review coverage" : "Fixture complete"}
      </Badge>
    </div>
  );
}

export function DashboardMetricCard({
  metric,
  filters,
  icon: Icon,
}: {
  metric: DashboardMetric;
  filters: DashboardFilters;
  icon: typeof LayoutDashboard;
}) {
  const content = (
    <Card className="h-full p-5 transition-colors hover:border-primary/35">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            {metric.label}
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight">
            {metric.displayValue}
          </p>
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-md bg-primary/8 text-primary">
          <Icon aria-hidden className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge tone={metric.tone}>{metric.classification}</Badge>
        {metric.comparison ? (
          <span className="text-xs text-muted-foreground">
            {metric.comparison}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        {metric.definition}
      </p>
    </Card>
  );

  return metric.drilldownMetric ? (
    <Link
      href={dashboardHref(
        `/dashboard/drilldowns/${metric.drilldownMetric}`,
        filters,
      )}
    >
      {content}
    </Link>
  ) : (
    content
  );
}

export function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
