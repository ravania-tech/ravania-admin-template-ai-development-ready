import type { SortingState } from "@tanstack/react-table";
export const STANDARD_PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export const DEFAULT_TABLE_PAGE_SIZE = 20;
export function sortingToQuery(sorting: SortingState) {
  const primary = sorting[0];
  return primary ? `${primary.desc ? "-" : ""}${primary.id}` : undefined;
}
export function normalizeAllowedSorting(
  sorting: SortingState,
  allowedSorts: readonly string[],
): SortingState {
  const primary = sorting[0];
  return primary && allowedSorts.includes(primary.id)
    ? [{ id: primary.id, desc: primary.desc }]
    : [];
}
export function queryToSorting(sort?: string): SortingState {
  if (!sort) return [];
  return [
    {
      id: sort.startsWith("-") ? sort.slice(1) : sort,
      desc: sort.startsWith("-"),
    },
  ];
}
export function tablePageRange(
  pageIndex: number,
  pageSize: number,
  visibleRows: number,
  total: number,
) {
  const first = total > 0 && visibleRows > 0 ? pageIndex * pageSize + 1 : 0;
  return { first, last: first ? Math.min(total, first + visibleRows - 1) : 0 };
}
export type ListQueryState = {
  search: string;
  page: number;
  pageSize: number;
  sort?: string;
  filters: Record<string, string>;
};
export function parseListQuery(
  params: URLSearchParams,
  allowedSorts: readonly string[],
  filterKeys: readonly string[] = [],
): ListQueryState {
  const rawSort = params.get("sort") ?? undefined;
  const field = rawSort?.replace(/^-/, "");
  return {
    search: params.get("search") ?? "",
    page: Math.max(1, Number(params.get("page")) || 1),
    pageSize: STANDARD_PAGE_SIZE_OPTIONS.includes(
      Number(params.get("page_size")) as 10 | 20 | 50 | 100,
    )
      ? Number(params.get("page_size"))
      : 20,
    sort: field && allowedSorts.includes(field) ? rawSort : undefined,
    filters: Object.fromEntries(
      filterKeys.flatMap((key) => {
        const value = params.get(key);
        return value ? [[key, value]] : [];
      }),
    ),
  };
}
