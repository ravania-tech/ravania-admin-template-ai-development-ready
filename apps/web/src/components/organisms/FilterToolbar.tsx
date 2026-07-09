"use client";

import type { ReactNode } from "react";

import { Badge } from "@/components/atoms/Badge";
import { SearchInput } from "@/components/molecules/SearchInput";

type FilterToolbarProps = {
  search?: string;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  filters?: ReactNode;
  actions?: ReactNode;
  activeFilters?: string[];
};

export function FilterToolbar({
  search = "",
  searchPlaceholder = "Search records",
  onSearchChange,
  filters,
  actions,
  activeFilters = [],
}: FilterToolbarProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 shadow-sm lg:flex-row lg:items-center">
        <SearchInput
          className="lg:max-w-sm"
          onChange={(event) => onSearchChange?.(event.target.value)}
          onClear={() => onSearchChange?.("")}
          placeholder={searchPlaceholder}
          value={search}
        />
        {filters ? <div className="flex flex-wrap gap-2">{filters}</div> : null}
        {actions ? (
          <div className="flex flex-wrap gap-2 lg:ml-auto">{actions}</div>
        ) : null}
      </div>
      {activeFilters.length ? (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map((filter) => (
            <Badge key={filter} tone="primary">
              {filter}
            </Badge>
          ))}
        </div>
      ) : null}
    </div>
  );
}
