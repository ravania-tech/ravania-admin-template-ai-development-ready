"use client";

import { useCallback, useEffect, useState } from "react";

import type { ListOptions } from "@/services/resources-service";
import type { ListResult } from "@/types/api";

const DEFAULT_PAGE_SIZE = 20;

export function useServerResourceList<T>(
  load: (options: ListOptions) => Promise<ListResult<T>>,
  sort?: string,
) {
  const [data, setData] = useState<ListResult<T>>({
    items: [],
    total: 0,
    page: 1,
    page_size: DEFAULT_PAGE_SIZE,
  });
  const [page, setPage] = useState(1);
  const [search, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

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
      pageSize: DEFAULT_PAGE_SIZE,
      search: debouncedSearch || undefined,
      sort,
    })
      .then((result) => {
        if (active) {
          setData(result);
          setError("");
        }
      })
      .catch((caught) => {
        if (active)
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to load records.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedSearch, load, page, revision, sort]);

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
  return {
    data,
    error,
    loading,
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    search,
    setPage: changePage,
    setSearch,
    refresh,
  };
}
