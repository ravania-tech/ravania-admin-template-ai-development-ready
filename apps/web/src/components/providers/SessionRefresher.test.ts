import { describe, expect, it } from "vitest";

import {
  SESSION_REFRESH_INTERVAL_MS,
  shouldRefreshSession,
} from "@/components/providers/SessionRefresher";

describe("session refresh timing", () => {
  it("refreshes only after the proactive interval", () => {
    expect(
      shouldRefreshSession(100, 100 + SESSION_REFRESH_INTERVAL_MS - 1),
    ).toBe(false);
    expect(shouldRefreshSession(100, 100 + SESSION_REFRESH_INTERVAL_MS)).toBe(
      true,
    );
  });
});
