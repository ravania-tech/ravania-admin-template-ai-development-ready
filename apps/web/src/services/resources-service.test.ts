import { describe, expect, it } from "vitest";
import {
  demoList,
  filterDemoUsers,
  sortDemoItems,
} from "@/services/resources-service";
describe("demo list parity", () => {
  it("filters the user-role relation rather than a missing direct property", () => {
    const users = [{ id: "u1" }, { id: "u2" }];
    expect(
      filterDemoUsers(
        users,
        { u1: ["r1"], u2: ["r2"] },
        { filters: { role_id: "r2" } },
      ),
    ).toEqual([{ id: "u2" }]);
  });
  it("stably sorts scalar and ISO date fields in both directions", () => {
    const records = [
      { id: "a", rank: 2, created_at: "2026-01-01T00:00:00Z" },
      { id: "b", rank: 1, created_at: "2026-02-01T00:00:00Z" },
      { id: "c", rank: 1, created_at: "2025-01-01T00:00:00Z" },
    ];
    expect(sortDemoItems(records, "rank").map((item) => item.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
    expect(
      sortDemoItems(records, "-created_at").map((item) => item.id),
    ).toEqual(["b", "a", "c"]);
  });
  it("applies search and filters before sorting and pagination", () => {
    const result = demoList(
      [
        { id: "1", name: "Alpha", status: "active" },
        { id: "2", name: "Beta", status: "inactive" },
        { id: "3", name: "Gamma", status: "active" },
      ],
      {
        search: "a",
        filters: { status: "active" },
        sort: "-name",
        page: 2,
        pageSize: 1,
      },
    );
    expect(result).toMatchObject({
      total: 2,
      page: 2,
      page_size: 1,
      items: [{ id: "1", name: "Alpha", status: "active" }],
    });
  });
});
