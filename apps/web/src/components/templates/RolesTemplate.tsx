"use client";

import { MoreHorizontal, Plus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/atoms/Badge";
import { Button, IconButton } from "@/components/atoms/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/molecules/DropdownMenu";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { roles, type DemoRole } from "@/config/demo-data";

const columns: ColumnDef<DemoRole>[] = [
  {
    accessorKey: "name",
    header: "Role",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-foreground">{row.original.name}</p>
        <p className="text-sm text-muted-foreground">
          {row.original.description}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "users",
    header: "Users",
  },
  {
    accessorKey: "permissions",
    header: "Permissions",
  },
  {
    accessorKey: "status",
    header: "Type",
    cell: ({ row }) => (
      <Badge tone={row.original.status === "System" ? "info" : "neutral"}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: "",
    cell: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            icon={<MoreHorizontal aria-hidden className="h-4 w-4" />}
            label="Open row actions"
            size="sm"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>View role</DropdownMenuItem>
          <DropdownMenuItem>Edit permissions</DropdownMenuItem>
          <DropdownMenuItem>Duplicate role</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

export function RolesTemplate() {
  return (
    <ResourceListTemplate
      action={
        <Button>
          <Plus aria-hidden className="h-4 w-4" />
          New role
        </Button>
      }
      columns={columns}
      data={roles}
      description="Define role groups and the permissions attached to each role."
      searchKeys={["name", "description", "status"]}
      title="Roles"
    />
  );
}
