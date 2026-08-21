import type { ApiErrorDetails, ApiValidationIssue } from "@/types/api";

export type UserFacingErrorKind =
  | "validation"
  | "conflict"
  | "permission"
  | "not_found"
  | "rate_limit"
  | "network"
  | "system";

export type UserFacingError = {
  kind: UserFacingErrorKind;
  title: string;
  description: string;
  issues: ApiValidationIssue[];
  referenceId?: string;
  retryable: boolean;
  retryAfterSeconds?: number;
};

type ErrorLike = Error & {
  code?: string;
  status?: number;
  details?: ApiErrorDetails;
  requestId?: string;
};

export function presentError(
  value: unknown,
  fallbackTitle = "Request could not be completed",
): UserFacingError {
  const error = value instanceof Error ? (value as ErrorLike) : undefined;
  const status = error?.status ?? 0;
  const code = error?.code ?? "request_failed";
  const issues = validIssues(error?.details?.issues);
  const kind = errorKind(status, code);
  const retryable =
    typeof error?.details?.retryable === "boolean"
      ? error.details.retryable
      : kind === "network" || kind === "system" || kind === "rate_limit";
  const retryAfter = error?.details?.retry_after_seconds;
  return {
    kind,
    title: errorTitle(kind, fallbackTitle),
    description:
      issues.length > 0
        ? "Review the items below, then try again."
        : error?.message ||
          "Try again. If the problem continues, contact an administrator.",
    issues,
    referenceId:
      kind === "network" || kind === "system" ? error?.requestId : undefined,
    retryable,
    retryAfterSeconds:
      typeof retryAfter === "number" &&
      Number.isFinite(retryAfter) &&
      retryAfter >= 0
        ? retryAfter
        : undefined,
  };
}

function validIssues(value: unknown): ApiValidationIssue[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.flatMap((item) => {
    if (
      !item ||
      typeof item !== "object" ||
      !("field" in item) ||
      !("code" in item) ||
      !("message" in item) ||
      typeof item.field !== "string" ||
      typeof item.code !== "string" ||
      typeof item.message !== "string" ||
      !item.message.trim()
    )
      return [];
    const issue = {
      field: item.field,
      code: item.code,
      message: item.message.trim(),
    };
    const key = `${issue.field}\u0000${issue.code}\u0000${issue.message}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [issue];
  });
}

function errorKind(status: number, code: string): UserFacingErrorKind {
  if (status === 400 || status === 422 || code === "validation_error")
    return "validation";
  if (status === 401 || status === 403) return "permission";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 429) return "rate_limit";
  if ([502, 503, 504].includes(status) || code.startsWith("upstream_"))
    return "network";
  return "system";
}

function errorTitle(kind: UserFacingErrorKind, fallback: string) {
  const titles: Record<UserFacingErrorKind, string> = {
    validation: "Review required information",
    permission: "Access is not available",
    not_found: "Record could not be found",
    conflict: "Record has changed",
    rate_limit: "Too many requests",
    network: "Service is temporarily unavailable",
    system: fallback,
  };
  return titles[kind];
}
