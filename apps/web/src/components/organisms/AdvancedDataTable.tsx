"use client";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { ChevronDown, Columns3, MoreHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Button, IconButton } from "@/components/atoms/Button";
import { Checkbox } from "@/components/atoms/Checkbox";
import { Card } from "@/components/atoms/Card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/molecules/DropdownMenu";
import { EmptyState } from "@/components/molecules/EmptyState";
import { SearchInput } from "@/components/molecules/SearchInput";
import { cn } from "@/lib/utils";

export type TableRequestState = {
  page: number;
  pageSize: number;
  search: string;
  sort?: string;
  filters?: Record<string, string>;
  total?: number;
};

type AdvancedDataTableProps<TData> = {
  columns: ColumnDef<TData>[];
  data: TData[];
  title?: string;
  toolbarActions?: ReactNode;
  rowActions?: (row: TData) => ReactNode;
  pageSize?: number;
};

export function AdvancedDataTable<TData>({
  columns,
  data,
  title = "Records",
  toolbarActions,
  rowActions,
  pageSize = 8,
}: AdvancedDataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [density, setDensity] = useState<"compact" | "comfortable">(
    "comfortable",
  );

  const selectionColumn: ColumnDef<TData> = {
    id: "select",
    enableSorting: false,
    enableHiding: false,
    header: ({ table }) => (
      <Checkbox
        aria-label="Select all rows"
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) =>
          table.toggleAllPageRowsSelected(Boolean(value))
        }
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label="Select row"
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
      />
    ),
  };

  const actionsColumn: ColumnDef<TData> | null = rowActions
    ? {
        id: "actions",
        enableSorting: false,
        enableHiding: false,
        header: "",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton
                icon={<MoreHorizontal aria-hidden className="h-4 w-4" />}
                label="Open row actions"
                size="sm"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {rowActions(row.original)}
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }
    : null;

  // TanStack Table intentionally exposes table methods from this hook.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: [
      selectionColumn,
      ...columns,
      ...(actionsColumn ? [actionsColumn] : []),
    ],
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
    initialState: { pagination: { pageIndex: 0, pageSize } },
    enableRowSelection: true,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center">
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {table.getFilteredRowModel().rows.length} visible,{" "}
            {Object.keys(rowSelection).length} selected
          </p>
        </div>
        <SearchInput
          className="xl:ml-auto xl:w-80"
          onChange={(event) => setGlobalFilter(event.target.value)}
          onClear={() => setGlobalFilter("")}
          value={globalFilter}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary">
              <Columns3 aria-hidden className="h-4 w-4" />
              Columns
              <ChevronDown aria-hidden className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
            {table
              .getAllLeafColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuItem
                  key={column.id}
                  onSelect={(event) => {
                    event.preventDefault();
                    column.toggleVisibility(!column.getIsVisible());
                  }}
                >
                  <Checkbox checked={column.getIsVisible()} />
                  {column.id}
                </DropdownMenuItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          onClick={() =>
            setDensity((current) =>
              current === "comfortable" ? "compact" : "comfortable",
            )
          }
          variant="secondary"
        >
          {density === "comfortable" ? "Comfortable" : "Compact"}
        </Button>
        {toolbarActions}
      </div>
      {Object.keys(rowSelection).length ? (
        <div className="border-b border-border bg-primary/5 px-4 py-3">
          <Badge tone="primary">
            {Object.keys(rowSelection).length} selected
          </Badge>
        </div>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-surface-muted text-muted-foreground">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    className="border-b border-border px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase"
                    key={header.id}
                  >
                    {header.isPlaceholder ? null : (
                      <button
                        className={cn(
                          "inline-flex items-center gap-1",
                          header.column.getCanSort() && "hover:text-foreground",
                        )}
                        disabled={!header.column.getCanSort()}
                        onClick={header.column.getToggleSortingHandler()}
                        type="button"
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  className="border-b border-border last:border-0"
                  key={row.id}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      className={cn(
                        "px-4 align-middle",
                        density === "comfortable" ? "py-3" : "py-2",
                      )}
                      key={cell.id}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td className="p-6" colSpan={table.getAllColumns().length}>
                  <EmptyState
                    description="Try adjusting search, filters, or column visibility."
                    title="No records found"
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount() || 1}
        </p>
        <div className="flex gap-2">
          <Button
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            size="sm"
            variant="secondary"
          >
            Previous
          </Button>
          <Button
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            size="sm"
            variant="secondary"
          >
            Next
          </Button>
        </div>
      </div>
    </Card>
  );
}
