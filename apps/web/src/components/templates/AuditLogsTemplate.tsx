"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/atoms/Badge";
import { ResourceState } from "@/components/molecules/ResourceState";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { useApiResource } from "@/hooks/useApiResource";
import { listAuditLogs } from "@/services/resources-service";
import type { AuditLog } from "@/types/api";

const columns: ColumnDef<AuditLog>[] = [
  {
    id: "actor",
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
    id: "resource",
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
    cell: ({ row }) => formatDate(row.original.created_at),
  },
];

export function AuditLogsTemplate() {
  const { data, error, loading } = useApiResource(
    () => listAuditLogs({ pageSize: 100, sort: "-created_at" }),
    [],
  );
  const events = data?.items ?? [];

  return (
    <div className="space-y-4">
      <ResourceState error={error} loading={loading} />
      <ResourceListTemplate
        columns={columns}
        data={events}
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
              {formatDate(event.created_at)}
            </time>
          </div>
        )}
        searchKeys={[
          "actor_name",
          "actor_email",
          "action",
          "resource_type",
          "object_label",
          "request_id",
        ]}
        title="Audit Logs"
      />
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
