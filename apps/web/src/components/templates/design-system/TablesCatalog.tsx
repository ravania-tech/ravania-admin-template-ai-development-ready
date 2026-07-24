"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Checkbox } from "@/components/atoms/Checkbox";
import { DropdownMenuItem } from "@/components/molecules/DropdownMenu";
import { DataTable } from "@/components/organisms/DataTable";
import { AdvancedDataTable } from "@/components/organisms/AdvancedDataTable";
import { KeyValueTable } from "@/components/templates/design-system/TableUtilities";
import {
  ComponentExample,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

type Row = {
  name: string;
  email: string;
  role: string;
  status: "Active" | "Pending" | "Disabled";
};

const rows: Row[] = [
  {
    name: "Admin User",
    email: "admin@example.com",
    role: "Owner",
    status: "Active",
  },
  {
    name: "Ops Lead",
    email: "ops@example.com",
    role: "Admin",
    status: "Active",
  },
  {
    name: "Read Only",
    email: "viewer@example.com",
    role: "Viewer",
    status: "Pending",
  },
  {
    name: "Support",
    email: "support@example.com",
    role: "Agent",
    status: "Disabled",
  },
];

const columns: ColumnDef<Row>[] = [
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
  { accessorKey: "role", header: "Role" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge
        tone={
          row.original.status === "Active"
            ? "success"
            : row.original.status === "Pending"
              ? "warning"
              : "danger"
        }
      >
        {row.original.status}
      </Badge>
    ),
  },
];

export function TablesCatalog() {
  return (
    <ShowcasePage
      description="Table patterns for list pages, bulk work, and record inspection."
      title="Tables"
    >
      <section className="space-y-4">
        <ComponentExample
          description="Use this for most admin resources when sorting and pagination are enough."
          title="Simple data table"
        >
          <DataTable columns={columns} data={rows} />
        </ComponentExample>

        <ComponentExample
          description="Use this when a list needs selection, column visibility, density, bulk actions, and row actions."
          title="Advanced data table"
        >
          <AdvancedDataTable
            columns={columns}
            data={rows}
            rowActions={() => (
              <>
                <DropdownMenuItem>View</DropdownMenuItem>
                <DropdownMenuItem>Edit</DropdownMenuItem>
              </>
            )}
            toolbarActions={<Button>New record</Button>}
          />
        </ComponentExample>

        <section className="grid gap-4 xl:grid-cols-2">
          <ComponentExample title="Key value table">
            <KeyValueTable
              rows={[
                { label: "Request ID", value: "req_01JZ..." },
                {
                  label: "Status",
                  value: <Badge tone="success">Processed</Badge>,
                },
                { label: "Selection", value: <Checkbox defaultChecked /> },
              ]}
            />
          </ComponentExample>
          <ComponentExample title="Server-ready state">
            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-sm text-slate-100">
              {JSON.stringify(
                {
                  page: 1,
                  pageSize: 20,
                  search: "admin",
                  sort: "created_at.desc",
                  filters: { status: "active" },
                  total: 128,
                },
                null,
                2,
              )}
            </pre>
          </ComponentExample>
        </section>
      </section>
    </ShowcasePage>
  );
}
