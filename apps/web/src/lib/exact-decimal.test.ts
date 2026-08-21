import { describe, expect, it } from "vitest";
import {
  compareExactDecimals,
  formatExactDecimal,
  multiplyExactDecimals,
  normalizeExactDecimalInputValue,
  normalizeUserDecimal,
  sumExactDecimals,
} from "@/lib/exact-decimal";
import { validateExactDecimalInput } from "@/components/molecules/ExactDecimalInput";

describe("exact decimal utilities", () => {
  it("preserves precision across arithmetic", () => {
    expect(sumExactDecimals(["0.1", "0.2"])).toBe("0.3");
    expect(multiplyExactDecimals("999999999999999.99", "3")).toBe(
      "2999999999999999.97",
    );
    expect(compareExactDecimals("1.200", "1.2")).toBe(0);
  });
  it("rejects invalid edits before form submission and permits optional clear", () => {
    expect(validateExactDecimalInput("12x")).toBeNull();
    expect(validateExactDecimalInput("")).toBe("");
    expect(validateExactDecimalInput("", { required: true })).toBeNull();
  });
  it("rounds halves away from zero", () => {
    expect(formatExactDecimal("-1.235", { maximumFractionDigits: 2 })).toBe(
      "-1.24",
    );
  });
  it("normalizes controlled parent values and resets", () => {
    expect(normalizeExactDecimalInputValue("1234.50", 2)).toEqual({
      canonical: "1234.5",
      display: "1,234.5",
      invalid: false,
    });
    expect(normalizeExactDecimalInputValue("", 2)).toEqual({
      canonical: "",
      display: "",
      invalid: false,
    });
    expect(normalizeExactDecimalInputValue("12.345", 2)).toEqual({
      canonical: "",
      display: "12.345",
      invalid: true,
    });
  });
  it("groups and rejects ambiguous input", () => {
    expect(formatExactDecimal("1234567.89")).toBe("1,234,567.89");
    expect(normalizeUserDecimal("1,234.50")).toBe("1234.5");
    expect(normalizeUserDecimal("1,23.50")).toBeNull();
  });
});
