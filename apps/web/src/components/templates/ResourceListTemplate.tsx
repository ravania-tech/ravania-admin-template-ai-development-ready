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
}: ResourceListTemplateProps<TData>) {
  const [search, setSearch] = useState("");
  const filteredData = useMemo(() => {
    if (!search || !searchKeys.length) {
      return data;
    }

    const normalizedSearch = search.toLowerCase();
    return data.filter((item) =>
      searchKeys.some((key) =>
        String(item[key] ?? "")
          .toLowerCase()
          .includes(normalizedSearch),
      ),
    );
  }, [data, search, searchKeys]);

  return (
    <div className="space-y-6">
      <PageHeader action={action} description={description} title={title} />
      <FilterToolbar
        filters={filters}
        onSearchChange={setSearch}
        search={search}
        searchPlaceholder={`Search ${title.toLowerCase()}`}
      />
      <DataTable
        columns={columns}
        data={filteredData}
        emptyDescription={emptyDescription}
        emptyTitle={emptyTitle}
        mobileCard={mobileCard}
      />
    </div>
  );
}
