"use client";

import { AlertTriangle } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/molecules/Alert";
import type { ApiValidationIssue } from "@/types/api";

export function FormErrorSummary({
  issues,
  fieldId,
  title = "Review required information",
}: {
  issues: ApiValidationIssue[];
  fieldId?: (field: string) => string;
  title?: string;
}) {
  if (!issues.length) return null;
  function focusField(field: string) {
    const target = document.getElementById(fieldId?.(field) ?? field);
    target?.focus();
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  return (
    <Alert role="alert" tone="danger">
      <AlertTitle className="flex items-center gap-2">
        <AlertTriangle aria-hidden className="h-4 w-4" />
        {title}
      </AlertTitle>
      <AlertDescription>
        Correct the following items, then try again.
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {issues.map((issue) => (
            <li key={`${issue.field}-${issue.code}-${issue.message}`}>
              <button
                className="text-left underline underline-offset-2 focus-visible:outline-2"
                onClick={() => focusField(issue.field)}
                type="button"
              >
                {issue.message}
              </button>
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
}
