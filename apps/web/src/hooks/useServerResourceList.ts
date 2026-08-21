"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SortingState } from "@tanstack/react-table";
import { normalizeAllowedSorting, parseListQuery } from "@/lib/table-query";

import type { ListOptions } from "@/services/resources-service";
import type { ListResult } from "@/types/api";

const DEFAULT_PAGE_SIZE = 20;

type ServerListOptions = {
  initialSort?: string;
  filters?: Record<string, string>;
  allowedSorts?: readonly string[];
};

export function useServerResourceList<T>(
  load: (options: ListOptions) => Promise<ListResult<T>>,
  options?: string | ServerListOptions,
) {
  const initialSort =
    typeof options === "string" ? options : options?.initialSort;
  const allowedSortKey = (
    typeof options === "string"
      ? [options.replace(/^-/, "")]
      : (options?.allowedSorts ?? [])
  ).join("|");
  const allowedSorts = useMemo(
    () => (allowedSortKey ? allowedSortKey.split("|") : []),
    [allowedSortKey],
  );
  const filterKey = JSON.stringify(
    typeof options === "string" ? {} : (options?.filters ?? {}),
  );
  const filters = useMemo<Record<string, string>>(
    () => JSON.parse(filterKey),
    [filterKey],
  );
  const [data, setData] = useState<ListResult<T>>({
    items: [],
    total: 0,
    page: 1,
    page_size: DEFAULT_PAGE_SIZE,
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeValue] = useState(DEFAULT_PAGE_SIZE);
  const [sort, setSort] = useState(initialSort);
  const [search, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [revision, setRevision] = useState(0);
  const queryInitialized = useRef(false);

  useEffect(() => {
    const query = parseListQuery(
      new URLSearchParams(window.location.search),
      allowedSorts,
    );
    const timer = window.setTimeout(() => {
      setPage(query.page);
      setPageSizeValue(query.pageSize);
      setSearchValue(query.search);
      setSort(query.sort ?? initialSort);
      queryInitialized.current = true;
    }, 0);
    return () => window.clearTimeout(timer);
  }, [allowedSortKey, allowedSorts, initialSort]);

  useEffect(() => {
    if (!queryInitialized.current) return;
    const params = new URLSearchParams(window.location.search);
    if (search) params.set("search", search);
    else params.delete("search");
    if (page > 1) params.set("page", String(page));
    else params.delete("page");
    if (pageSize !== DEFAULT_PAGE_SIZE)
      params.set("page_size", String(pageSize));
    else params.delete("page_size");
    if (sort) params.set("sort", sort);
    else params.delete("sort");
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${params.size ? `?${params}` : ""}${window.location.hash}`,
    );
  }, [filterKey, filters, page, pageSize, search, sort]);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    load({
      page,
      pageSize,
      search: debouncedSearch || undefined,
      sort,
      filters,
    })
      .then((result) => {
        if (active) {
          setData(result);
          setError(null);
        }
      })
      .catch((caught) => {
        if (active) setError(caught);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedSearch, filters, load, page, pageSize, revision, sort]);

  const changePage = useCallback((value: number) => {
    setLoading(true);
    setPage(value);
  }, []);
  const setSearch = useCallback((value: string) => {
    setLoading(true);
    setSearchValue(value);
    setPage(1);
  }, []);
  const refresh = useCallback(() => {
    setLoading(true);
    setRevision((value) => value + 1);
  }, []);
  const setPageSize = useCallback((value: number) => {
    setLoading(true);
    setPageSizeValue(value);
    setPage(1);
  }, []);
  const sorting = useMemo<SortingState>(
    () =>
      sort ? [{ id: sort.replace(/^-/, ""), desc: sort.startsWith("-") }] : [],
    [sort],
  );
  const setSorting = useCallback(
    (value: SortingState) => {
      const next = normalizeAllowedSorting(value, allowedSorts)[0];
      setSort(next ? `${next.desc ? "-" : ""}${next.id}` : undefined);
      setPage(1);
      setLoading(true);
    },
    [allowedSorts],
  );
  return {
    data,
    error,
    loading,
    page,
    pageSize,
    search,
    setPage: changePage,
    setSearch,
    setPageSize,
    sorting,
    setSorting,
    sort,
    refresh,
  };
}
