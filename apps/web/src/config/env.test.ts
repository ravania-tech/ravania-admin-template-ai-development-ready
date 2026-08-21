import { describe, expect, it } from "vitest";

import { parseServerEnv, resolveDisplayConfig } from "@/config/env";

describe("parseServerEnv", () => {
  it("uses safe local defaults", () => {
    const value = parseServerEnv({ NODE_ENV: "test" });
    expect(value.API_INTERNAL_BASE_URL).toBe("http://localhost:8080/api/v1");
    expect(value.DEMO_MODE).toBe("false");
  });

  it("resolves display and deployment configuration", () => {
    expect(resolveDisplayConfig({ NODE_ENV: "test" })).toEqual({
      locale: "en-GB",
      timeZone: "UTC",
      deploymentMode: "development",
    });
    expect(
      resolveDisplayConfig({ NODE_ENV: "test", DEMO_MODE: "true" })
        .deploymentMode,
    ).toBe("demo");
    expect(
      resolveDisplayConfig({
        NODE_ENV: "production",
        DEPLOYMENT_MODE: "staging",
      }).deploymentMode,
    ).toBe("staging");
    expect(
      resolveDisplayConfig({
        NODE_ENV: "test",
        DISPLAY_TIMEZONE: "Invalid/Zone",
      }).timeZone,
    ).toBe("UTC");
    expect(
      resolveDisplayConfig({
        NODE_ENV: "test",
        DISPLAY_LOCALE: "not_a_locale",
      }).locale,
    ).toBe("en-GB");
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
