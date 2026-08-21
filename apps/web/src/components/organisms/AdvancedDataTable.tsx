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
  type PaginationState,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/molecules/Select";
import {
  queryToSorting,
  sortingToQuery,
  STANDARD_PAGE_SIZE_OPTIONS,
} from "@/lib/table-query";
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
  pageSizeOptions?: readonly number[];
  requestState?: TableRequestState;
  onRequestStateChange?: (state: TableRequestState) => void;
};

export function AdvancedDataTable<TData>({
  columns,
  data,
  title = "Records",
  toolbarActions,
  rowActions,
  pageSize = 20,
  pageSizeOptions = STANDARD_PAGE_SIZE_OPTIONS,
  requestState,
  onRequestStateChange,
}: AdvancedDataTableProps<TData>) {
  const [localSorting, setLocalSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [localGlobalFilter, setLocalGlobalFilter] = useState("");
  const [localPagination, setLocalPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });
  const [density, setDensity] = useState<"compact" | "comfortable">(
    "comfortable",
  );
  const sorting = requestState
    ? queryToSorting(requestState.sort)
    : localSorting;
  const globalFilter = requestState?.search ?? localGlobalFilter;
  const pagination = requestState
    ? {
        pageIndex: Math.max(0, requestState.page - 1),
        pageSize: requestState.pageSize,
      }
    : localPagination;
  const updateRequest = (patch: Partial<TableRequestState>) =>
    requestState && onRequestStateChange?.({ ...requestState, ...patch });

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
      pagination,
    },
    manualPagination: Boolean(requestState),
    manualSorting: Boolean(requestState),
    manualFiltering: Boolean(requestState),
    pageCount: requestState
      ? Math.max(
          1,
          Math.ceil((requestState.total ?? 0) / requestState.pageSize),
        )
      : undefined,
    enableMultiSort: false,
    enableRowSelection: true,
    onSortingChange: (updater) => {
      const next = (
        typeof updater === "function" ? updater(sorting) : updater
      ).slice(0, 1);
      if (requestState) updateRequest({ sort: sortingToQuery(next), page: 1 });
      else setLocalSorting(next);
    },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(globalFilter) : updater;
      if (requestState) updateRequest({ search: next, page: 1 });
      else setLocalGlobalFilter(next);
    },
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(pagination) : updater;
      if (requestState)
        updateRequest({
          page: next.pageSize === pagination.pageSize ? next.pageIndex + 1 : 1,
          pageSize: next.pageSize,
        });
      else setLocalPagination(next);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  const total = requestState?.total ?? table.getFilteredRowModel().rows.length;
  const visibleRows = table.getRowModel().rows.length;
  const firstRow =
    total && visibleRows ? pagination.pageIndex * pagination.pageSize + 1 : 0;
  const lastRow = firstRow ? Math.min(total, firstRow + visibleRows - 1) : 0;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center">
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {visibleRows} visible, {Object.keys(rowSelection).length} selected
          </p>
        </div>
        <SearchInput
          className="xl:ml-auto xl:w-80"
          onChange={(event) => table.setGlobalFilter(event.target.value)}
          onClear={() => table.setGlobalFilter("")}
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
                    aria-sort={
                      header.column.getIsSorted() === "asc"
                        ? "ascending"
                        : header.column.getIsSorted() === "desc"
                          ? "descending"
                          : header.column.getCanSort()
                            ? "none"
                            : undefined
                    }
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
        <p aria-live="polite" className="text-sm text-muted-foreground">
          Showing {firstRow}-{lastRow} of {total} records
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            onValueChange={(value) => table.setPageSize(Number(value))}
            value={String(pagination.pageSize)}
          >
            <SelectTrigger aria-label="Rows per page" className="h-8 w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[...new Set([...pageSizeOptions, pagination.pageSize])]
                .sort((a, b) => a - b)
                .map((value) => (
                  <SelectItem key={value} value={String(value)}>
                    {value}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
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
