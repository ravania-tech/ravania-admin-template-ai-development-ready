import { describe, expect, it } from "vitest";

import { parseServerEnv } from "@/config/env";

describe("parseServerEnv", () => {
  it("uses safe local defaults", () => {
    const value = parseServerEnv({ NODE_ENV: "test" });
    expect(value.API_INTERNAL_BASE_URL).toBe("http://localhost:8080/api/v1");
    expect(value.DEMO_MODE).toBe("false");
  });

  it("rejects demo mode in production", () => {
    expect(() =>
      parseServerEnv({ NODE_ENV: "production", DEMO_MODE: "true" }),
    ).toThrow(/DEMO_MODE/);
  });

  it("requires secure SameSite=None cookies", () => {
    expect(() =>
      parseServerEnv({
        AUTH_COOKIE_SAME_SITE: "none",
        AUTH_COOKIE_SECURE: "false",
      }),
    ).toThrow(/SameSite=None/);
  });
});
