import { describe, expect, it } from "vitest";
import {
  DEFAULT_TABLE_PAGE_SIZE,
  normalizeAllowedSorting,
  parseListQuery,
  queryToSorting,
  sortingToQuery,
  tablePageRange,
} from "@/lib/table-query";
describe("table query state", () => {
  it("round trips single-column sorting", () => {
    expect(sortingToQuery(queryToSorting("-created_at"))).toBe("-created_at");
  });
  it("allowlists sorting and normalizes pagination", () => {
    const state = parseListQuery(
      new URLSearchParams("page=-1&page_size=500&sort=password&status=active"),
      ["name"],
      ["status"],
    );
    expect(state).toMatchObject({
      page: 1,
      pageSize: 20,
      sort: undefined,
      filters: { status: "active" },
    });
  });
  it("drops unsupported interactive sorting while retaining supported direction", () => {
    expect(
      normalizeAllowedSorting(
        [{ id: "description", desc: false }],
        ["name", "resource"],
      ),
    ).toEqual([]);
    expect(
      normalizeAllowedSorting(
        [
          { id: "resource", desc: true },
          { id: "name", desc: false },
        ],
        ["name", "resource"],
      ),
    ).toEqual([{ id: "resource", desc: true }]);
  });
  it("uses the standard default and computes accurate server ranges", () => {
    expect(DEFAULT_TABLE_PAGE_SIZE).toBe(20);
    expect(tablePageRange(1, 20, 7, 27)).toEqual({ first: 21, last: 27 });
    expect(tablePageRange(0, 20, 0, 0)).toEqual({ first: 0, last: 0 });
  });
});
