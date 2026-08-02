"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { EmptyState } from "@/components/molecules/EmptyState";
import { PageHeader } from "@/components/molecules/PageHeader";
import { DataTable } from "@/components/organisms/DataTable";
import { getDashboardDemoData } from "@/features/dashboard/dashboard-demo-data";
import {
  dashboardHref,
  parseDashboardFilters,
} from "@/features/dashboard/dashboard-query-state";
import type { DrilldownRow } from "@/features/dashboard/dashboard-types";

const columns: ColumnDef<DrilldownRow>[] = [
  {
    accessorKey: "reference",
    header: "Reference",
    cell: ({ row }) => (
      <span className="font-semibold">{row.original.reference}</span>
    ),
  },
  { accessorKey: "team", header: "Team" },
  { accessorKey: "context", header: "Context" },
  { accessorKey: "owner", header: "Owner" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge tone={statusTone(row.original.status)}>
        {row.original.status}
      </Badge>
    ),
  },
  { accessorKey: "value", header: "Value" },
  { accessorKey: "date", header: "Updated" },
];

export function DashboardDrilldown({ metric }: { metric: string }) {
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => parseDashboardFilters(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );
  const drilldown = getDashboardDemoData(filters).drilldowns[metric];

  if (!drilldown) {
    return (
      <EmptyState
        action={
          <Button asChild variant="secondary">
            <Link href={dashboardHref("/dashboard", filters)}>
              Back to dashboard
            </Link>
          </Button>
        }
        description="This metric does not expose a record-level fixture. Return to the dashboard and choose a linked KPI."
        title="Drill-down unavailable"
      />
    );
  }

  return (
    <div className="space-y-6">
      <Button asChild size="sm" variant="ghost">
        <Link href={dashboardHref("/dashboard", filters)}>
          <ArrowLeft aria-hidden className="h-4 w-4" />
          Back to dashboard
        </Link>
      </Button>
      <PageHeader
        description={drilldown.metric.definition}
        eyebrow="Dashboard drill-down"
        meta={
          <>
            <Badge tone={drilldown.metric.tone}>
              {drilldown.metric.classification}
            </Badge>
            <Badge tone="neutral">
              {drilldown.rows.length} matching records
            </Badge>
          </>
        }
        title={drilldown.metric.label}
      />
      <DataTable
        columns={columns}
        data={drilldown.rows}
        emptyDescription="Adjust the active dashboard filters to include matching records."
        emptyTitle="No matching fixture records"
        mobileCard={(row) => (
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">{row.reference}</p>
              <Badge tone={statusTone(row.status)}>{row.status}</Badge>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {row.team} · {row.owner}
            </p>
            <p className="mt-1 text-sm">
              {row.context} · {row.value}
            </p>
          </div>
        )}
        pageSize={8}
      />
    </div>
  );
}

function statusTone(
  status: string,
): "neutral" | "success" | "warning" | "danger" {
  if (status === "Reconciled") return "success";
  if (status === "Overdue") return "danger";
  if (status === "At risk" || status === "Pending") return "warning";
  return "neutral";
}
