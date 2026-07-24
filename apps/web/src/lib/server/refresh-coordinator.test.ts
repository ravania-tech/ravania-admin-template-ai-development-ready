import { describe, expect, it, vi } from "vitest";

import { createRefreshCoordinator } from "@/lib/server/refresh-coordinator";

describe("createRefreshCoordinator", () => {
  it("shares concurrent refreshes for one token", async () => {
    const refresh = vi.fn(async () => {
      await Promise.resolve();
      return "rotated";
    });
    const coordinated = createRefreshCoordinator(refresh);

    const [first, second] = await Promise.all([
      coordinated("same-token"),
      coordinated("same-token"),
    ]);

    expect(first).toBe("rotated");
    expect(second).toBe("rotated");
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
