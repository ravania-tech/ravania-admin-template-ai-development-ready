"use client";

import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button, IconButton } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { EmptyState } from "@/components/molecules/EmptyState";
import { cn } from "@/lib/utils";

type DataTableProps<TData> = {
  columns: ColumnDef<TData>[];
  data: TData[];
  emptyTitle?: string;
  emptyDescription?: string;
  pageSize?: number;
  className?: string;
  tableClassName?: string;
  mobileCard?: (item: TData) => ReactNode;
  serverPagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
  };
};

export function DataTable<TData>({
  columns,
  data,
  emptyTitle = "No records",
  emptyDescription = "Records will appear here when they are available.",
  pageSize = 8,
  className,
  tableClassName,
  mobileCard,
  serverPagination,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const pagination: PaginationState = serverPagination
    ? {
        pageIndex: Math.max(0, serverPagination.page - 1),
        pageSize: serverPagination.pageSize,
      }
    : { pageIndex: 0, pageSize };
  // TanStack Table intentionally exposes table methods from this hook.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    columns,
    data,
    state: { sorting, ...(serverPagination ? { pagination } : {}) },
    initialState: {
      pagination: { pageIndex: 0, pageSize },
    },
    onSortingChange: setSorting,
    onPaginationChange: serverPagination
      ? (updater) => {
          const next =
            typeof updater === "function" ? updater(pagination) : updater;
          serverPagination.onPageChange(next.pageIndex + 1);
        }
      : undefined,
    manualPagination: Boolean(serverPagination),
    pageCount: serverPagination
      ? Math.max(
          1,
          Math.ceil(serverPagination.total / serverPagination.pageSize),
        )
      : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <Card className={cn("overflow-hidden", className)}>
      {mobileCard ? (
        <div className="grid gap-3 p-3 md:hidden">
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <div className="rounded-md border border-border p-4" key={row.id}>
                {mobileCard(row.original)}
              </div>
            ))
          ) : (
            <EmptyState description={emptyDescription} title={emptyTitle} />
          )}
        </div>
      ) : null}
      <div className={cn("overflow-x-auto", mobileCard && "hidden md:block")}>
        <table
          className={cn(
            "w-full min-w-[760px] border-collapse text-sm",
            tableClassName,
          )}
        >
          <thead className="bg-surface-muted text-muted-foreground">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const sortable = header.column.getCanSort();
                  const sortState = header.column.getIsSorted();
                  const SortIcon =
                    sortState === "asc"
                      ? ArrowUp
                      : sortState === "desc"
                        ? ArrowDown
                        : ChevronsUpDown;

                  return (
                    <th
                      className="border-b border-border px-4 py-3 text-left text-xs font-semibold tracking-wide uppercase"
                      key={header.id}
                      scope="col"
                    >
                      {header.isPlaceholder ? null : sortable ? (
                        <button
                          className="inline-flex items-center gap-1.5 hover:text-foreground"
                          onClick={header.column.getToggleSortingHandler()}
                          type="button"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          <SortIcon aria-hidden className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </th>
                  );
                })}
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
                    <td className="px-4 py-3 align-middle" key={cell.id}>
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
                <td className="p-6" colSpan={columns.length}>
                  <EmptyState
                    description={emptyDescription}
                    title={emptyTitle}
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {serverPagination?.total ?? table.getFilteredRowModel().rows.length}{" "}
          record
          {(serverPagination?.total ??
            table.getFilteredRowModel().rows.length) === 1
            ? ""
            : "s"}
        </p>
        <div className="flex items-center gap-2">
          <IconButton
            disabled={!table.getCanPreviousPage()}
            icon={<ChevronLeft aria-hidden className="h-4 w-4" />}
            label="Previous page"
            onClick={() => table.previousPage()}
            size="sm"
            variant="secondary"
          />
          <Button size="sm" variant="ghost">
            {table.getState().pagination.pageIndex + 1} /{" "}
            {table.getPageCount() || 1}
          </Button>
          <IconButton
            disabled={!table.getCanNextPage()}
            icon={<ChevronRight aria-hidden className="h-4 w-4" />}
            label="Next page"
            onClick={() => table.nextPage()}
            size="sm"
            variant="secondary"
          />
        </div>
      </div>
    </Card>
  );
}
