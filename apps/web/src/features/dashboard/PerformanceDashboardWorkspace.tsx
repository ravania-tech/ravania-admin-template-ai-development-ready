"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { EmptyState } from "@/components/molecules/EmptyState";
import {
  DashboardFilterBar,
  DashboardHeader,
  DataCoverageBar,
} from "@/features/dashboard/DashboardChrome";
import { getDashboardDemoData } from "@/features/dashboard/dashboard-demo-data";
import {
  defaultDashboardFilters,
  parseDashboardFilters,
  serializeDashboardFilters,
} from "@/features/dashboard/dashboard-query-state";
import type {
  DashboardFilters,
  DashboardView,
} from "@/features/dashboard/dashboard-types";
import { DashboardViewContent } from "@/features/dashboard/DashboardViews";

export function PerformanceDashboardWorkspace({
  view,
  enabled,
}: {
  view: DashboardView;
  enabled: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => parseDashboardFilters(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );
  const data = useMemo(() => getDashboardDemoData(filters), [filters]);

  if (!enabled) {
    return (
      <EmptyState
        className="min-h-[28rem]"
        description="Set DASHBOARD_DEMO_ENABLED=true only when a project intentionally wants the fictional preview. Production defaults to disabled."
        title="Dashboard demo is disabled"
      />
    );
  }

  function navigate(next: DashboardFilters) {
    const query = serializeDashboardFilters(next).toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    <div className="space-y-6">
      <DashboardHeader filters={filters} meta={data.meta} view={view} />
      <DashboardFilterBar
        filters={filters}
        onChange={(key, value) => navigate({ ...filters, [key]: value })}
        onReset={() => navigate(defaultDashboardFilters)}
      />
      <DataCoverageBar meta={data.meta} />
      <DashboardViewContent data={data} filters={filters} view={view} />
    </div>
  );
}
