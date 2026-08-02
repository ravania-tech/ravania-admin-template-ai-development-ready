"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { ColumnDef } from "@tanstack/react-table";

import { PageHeader } from "@/components/molecules/PageHeader";
import { DataTable } from "@/components/organisms/DataTable";
import { FilterToolbar } from "@/components/organisms/FilterToolbar";

type ResourceListTemplateProps<TData extends object> = {
  title: string;
  description?: string;
  action?: ReactNode;
  columns: ColumnDef<TData>[];
  data: TData[];
  searchKeys?: Array<keyof TData>;
  filters?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  mobileCard?: (item: TData) => ReactNode;
  controlledSearch?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  };
  serverPagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
  };
};

export function ResourceListTemplate<TData extends object>({
  title,
  description,
  action,
  columns,
  data,
  searchKeys = [],
  filters,
  emptyTitle,
  emptyDescription,
  mobileCard,
  controlledSearch,
  serverPagination,
}: ResourceListTemplateProps<TData>) {
  const [search, setSearch] = useState("");
  const activeSearch = controlledSearch?.value ?? search;
  const filteredData = useMemo(() => {
    if (controlledSearch || !activeSearch || !searchKeys.length) {
      return data;
    }

    const normalizedSearch = activeSearch.toLowerCase();
    return data.filter((item) =>
      searchKeys.some((key) =>
        String(item[key] ?? "")
          .toLowerCase()
          .includes(normalizedSearch),
      ),
    );
  }, [activeSearch, controlledSearch, data, searchKeys]);

  return (
    <div className="space-y-6">
      <PageHeader action={action} description={description} title={title} />
      <FilterToolbar
        filters={filters}
        onSearchChange={controlledSearch?.onChange ?? setSearch}
        search={activeSearch}
        searchPlaceholder={
          controlledSearch?.placeholder ?? `Search ${title.toLowerCase()}`
        }
      />
      <DataTable
        columns={columns}
        data={filteredData}
        emptyDescription={emptyDescription}
        emptyTitle={emptyTitle}
        mobileCard={mobileCard}
        serverPagination={serverPagination}
      />
    </div>
  );
}
