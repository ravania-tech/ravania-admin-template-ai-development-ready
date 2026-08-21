import { describe, expect, it } from "vitest";
import {
  dateTimeInputToRFC3339,
  formatDateOnly,
  formatTimestamp,
  normalizeDateTimeInputValue,
  toDateInputValue,
  validateDateTimeInput,
} from "@/lib/date-time";

describe("date and time display", () => {
  it("keeps date-only values stable", () => {
    expect(toDateInputValue("2026-08-21T23:00:00-10:00")).toBe("2026-08-21");
    expect(formatDateOnly("2026-02-30")).toBe("—");
  });
  it("falls back to UTC for invalid timezones", () => {
    expect(
      formatTimestamp("2026-01-01T00:00:00Z", { timeZone: "Not/AZone" }),
    ).toBe(formatTimestamp("2026-01-01T00:00:00Z", { timeZone: "UTC" }));
  });
  it("rejects local times skipped by DST", () => {
    expect(
      dateTimeInputToRFC3339("2026-03-08T02:30", "America/New_York"),
    ).toBeNull();
    expect(
      dateTimeInputToRFC3339("2026-03-08T03:30", "America/New_York"),
    ).toMatch(/T/);
  });
  it("clears optional values and rejects invalid values instead of retaining stale canonical data", () => {
    expect(validateDateTimeInput("", "UTC", false)).toBe("");
    expect(validateDateTimeInput("", "UTC", true)).toBeNull();
    expect(
      validateDateTimeInput("2026-03-08T02:30", "America/New_York"),
    ).toBeNull();
  });
  it("normalizes controlled parent values and resets", () => {
    expect(normalizeDateTimeInputValue("2026-01-01T00:00:00Z", "UTC")).toEqual({
      canonical: "2026-01-01T00:00:00.000+00:00",
      display: "2026-01-01T00:00",
      invalid: false,
    });
    expect(normalizeDateTimeInputValue("", "UTC")).toEqual({
      canonical: "",
      display: "",
      invalid: false,
    });
    expect(normalizeDateTimeInputValue("not-a-date", "UTC")).toEqual({
      canonical: "",
      display: "",
      invalid: true,
    });
  });
});
