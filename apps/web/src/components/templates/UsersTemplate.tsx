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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/molecules/Select";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { users, type DemoUser } from "@/config/demo-data";

const statusTone: Record<DemoUser["status"], "success" | "warning" | "danger"> = {
  Active: "success",
  Invited: "warning",
  Suspended: "danger",
};

const columns: ColumnDef<DemoUser>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-foreground">{row.original.name}</p>
        <p className="text-sm text-muted-foreground">{row.original.email}</p>
      </div>
    ),
  },
  {
    accessorKey: "role",
    header: "Role",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge tone={statusTone[row.original.status]}>{row.original.status}</Badge>
    ),
  },
  {
    accessorKey: "lastSeen",
    header: "Last seen",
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
          <DropdownMenuItem>View profile</DropdownMenuItem>
          <DropdownMenuItem>Edit access</DropdownMenuItem>
          <DropdownMenuItem>Disable user</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

export function UsersTemplate() {
  return (
    <ResourceListTemplate
      action={
        <Button>
          <Plus aria-hidden className="h-4 w-4" />
          New user
        </Button>
      }
      columns={columns}
      data={users}
      description="Manage internal accounts, invitations, and access status."
      filters={
        <Select defaultValue="all">
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="invited">Invited</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
      }
      searchKeys={["name", "email", "role", "status"]}
      title="Users"
    />
  );
}
