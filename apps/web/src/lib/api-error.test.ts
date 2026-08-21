import { describe, expect, it } from "vitest";
import { presentError } from "@/lib/api-error";
import { ApiClientError } from "@/services/api-client";
describe("presentError", () => {
  it("preserves and deduplicates valid validation issues", () => {
    const issue = {
      field: "email",
      code: "invalid",
      message: "Use a valid email.",
    };
    const result = presentError(
      new ApiClientError("invalid", "validation_error", 422, {
        issues: [issue, issue, { nope: true }] as never,
      }),
    );
    expect(result.kind).toBe("validation");
    expect(result.issues).toEqual([issue]);
  });
  it("rejects malformed issue containers", () => {
    expect(
      presentError(
        new ApiClientError("invalid", "validation_error", 422, {
          issues: "bad" as never,
        }),
      ).issues,
    ).toEqual([]);
  });
  it.each([
    [401, "permission"],
    [403, "permission"],
    [409, "conflict"],
    [429, "rate_limit"],
    [500, "system"],
  ] as const)("maps status %s to %s", (status, kind) => {
    expect(
      presentError(new ApiClientError("failure", "request_failed", status))
        .kind,
    ).toBe(kind);
  });
  it("exposes retry guidance and request references", () => {
    const result = presentError(
      new ApiClientError(
        "unavailable",
        "request_failed",
        503,
        { retryable: true, retry_after_seconds: 5 },
        "req-1",
      ),
    );
    expect(result).toMatchObject({
      kind: "network",
      retryable: true,
      retryAfterSeconds: 5,
      referenceId: "req-1",
    });
  });
  it("normalizes malformed retry metadata", () => {
    const result = presentError(
      new ApiClientError("busy", "request_failed", 429, {
        retryable: "yes" as never,
        retry_after_seconds: -3,
      }),
    );
    expect(result.retryable).toBe(true);
    expect(result.retryAfterSeconds).toBeUndefined();
  });
  it("provides a safe fallback for non-Error network failures", () => {
    expect(presentError({ reason: "offline" })).toMatchObject({
      kind: "system",
      retryable: true,
      referenceId: undefined,
    });
  });
});
