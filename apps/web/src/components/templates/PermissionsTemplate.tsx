"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/atoms/Badge";
import { ResourceState } from "@/components/molecules/ResourceState";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { useApiResource } from "@/hooks/useApiResource";
import { listPermissions } from "@/services/resources-service";
import type { Permission } from "@/types/api";

const columns: ColumnDef<Permission>[] = [
  { accessorKey: "name", header: "Permission" },
  {
    accessorKey: "resource",
    header: "Resource",
    cell: ({ row }) => <Badge tone="neutral">{row.original.resource}</Badge>,
  },
  { accessorKey: "action", header: "Action" },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => row.original.description || "—",
  },
];

export function PermissionsTemplate() {
  const { data, error, loading } = useApiResource(
    () => listPermissions({ pageSize: 100, sort: "resource" }),
    [],
  );
  return (
    <div className="space-y-4">
      <ResourceState error={error} loading={loading} />
      <ResourceListTemplate
        columns={columns}
        data={data?.items ?? []}
        description="Review the stable permission catalogue used by role policies."
        mobileCard={(permission) => (
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium break-all">{permission.name}</p>
              <Badge tone="neutral">{permission.resource}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {permission.description || "No description"}
            </p>
          </div>
        )}
        searchKeys={["name", "resource", "action", "description"]}
        title="Permissions"
      />
    </div>
  );
}
