"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/atoms/Badge";
import { ResourceState } from "@/components/molecules/ResourceState";
import { DisplayDateTime } from "@/components/molecules/DisplayDateTime";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { useServerResourceList } from "@/hooks/useServerResourceList";
import { listAuditLogs } from "@/services/resources-service";
import type { AuditLog } from "@/types/api";

const columns: ColumnDef<AuditLog>[] = [
  {
    id: "actor",
    enableSorting: false,
    header: "Actor",
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.actor_name || "System"}</p>
        <p className="text-xs text-muted-foreground">
          {row.original.actor_email || "Automated event"}
        </p>
      </div>
    ),
  },
  { accessorKey: "action", header: "Action" },
  {
    accessorKey: "resource_type",
    header: "Resource",
    cell: ({ row }) => (
      <div>
        <Badge tone="neutral">{row.original.resource_type}</Badge>
        <p className="mt-1 text-xs text-muted-foreground">
          {row.original.object_label || row.original.resource_id || "—"}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "request_id",
    enableSorting: false,
    header: "Request",
    cell: ({ row }) => (
      <span className="font-mono text-xs">
        {row.original.request_id?.slice(0, 12) || "—"}
      </span>
    ),
  },
  {
    accessorKey: "created_at",
    header: "Time",
    cell: ({ row }) => (
      <DisplayDateTime seconds value={row.original.created_at} />
    ),
  },
];

export function AuditLogsTemplate() {
  const list = useServerResourceList(listAuditLogs, {
    initialSort: "-created_at",
    allowedSorts: ["action", "created_at", "resource_type"],
  });

  return (
    <div className="space-y-4">
      <ResourceState
        error={list.error}
        loading={list.loading}
        onRetry={list.refresh}
      />
      <ResourceListTemplate
        columns={columns}
        controlledSearch={{
          value: list.search,
          onChange: list.setSearch,
          placeholder: "Search audit events",
        }}
        data={list.data.items}
        description="Inspect immutable security and administration events."
        mobileCard={(event) => (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium">{event.action}</p>
              <Badge tone="neutral">{event.resource_type}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {event.actor_name || event.actor_email || "System"} ·{" "}
              {event.object_label || event.resource_id || "No object"}
            </p>
            <time className="text-xs text-muted-foreground">
              <DisplayDateTime seconds value={event.created_at} />
            </time>
          </div>
        )}
        serverPagination={{
          page: list.page,
          pageSize: list.pageSize,
          total: list.data.total,
          onPageChange: list.setPage,
          onPageSizeChange: list.setPageSize,
        }}
        serverSorting={{
          sorting: list.sorting,
          onSortingChange: list.setSorting,
        }}
        title="Audit Logs"
      />
    </div>
  );
}
