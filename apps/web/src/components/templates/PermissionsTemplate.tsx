"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/atoms/Badge";
import { ResourceState } from "@/components/molecules/ResourceState";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { useServerResourceList } from "@/hooks/useServerResourceList";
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
    enableSorting: false,
    header: "Description",
    cell: ({ row }) => row.original.description || "—",
  },
];

export function PermissionsTemplate() {
  const list = useServerResourceList(listPermissions, {
    initialSort: "resource",
    allowedSorts: ["created_at", "name", "resource", "action"],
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
          placeholder: "Search permissions",
        }}
        data={list.data.items}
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
        title="Permissions"
      />
    </div>
  );
}
