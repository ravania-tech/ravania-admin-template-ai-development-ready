"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/atoms/Badge";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { auditEvents } from "@/config/demo-data";

type AuditLogRow = (typeof auditEvents)[number];

const columns: ColumnDef<AuditLogRow>[] = [
  {
    accessorKey: "actor",
    header: "Actor",
  },
  {
    accessorKey: "action",
    header: "Action",
  },
  {
    accessorKey: "resource",
    header: "Resource",
  },
  {
    accessorKey: "time",
    header: "Time",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge tone={row.original.status}>{row.original.status}</Badge>
    ),
  },
];

export function AuditLogsTemplate() {
  return (
    <ResourceListTemplate
      columns={columns}
      data={[...auditEvents]}
      description="Inspect system activity and security-relevant actions."
      searchKeys={["actor", "action", "resource", "status"]}
      title="Audit Logs"
    />
  );
}
