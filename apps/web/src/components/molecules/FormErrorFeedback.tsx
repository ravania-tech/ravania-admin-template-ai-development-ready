"use client";

import { Button } from "@/components/atoms/Button";
import { ErrorState } from "@/components/molecules/ErrorState";
import { FormErrorSummary } from "@/components/molecules/FormErrorSummary";
import { presentError } from "@/lib/api-error";

export function FormErrorFeedback({
  error,
  fieldId,
  onRetry,
  title,
}: {
  error: unknown;
  fieldId?: (field: string) => string;
  onRetry?: () => void;
  title?: string;
}) {
  if (!error) return null;
  const presentation = presentError(error, title);
  if (presentation.issues.length)
    return (
      <FormErrorSummary
        fieldId={fieldId}
        issues={presentation.issues}
        title={presentation.title}
      />
    );
  return (
    <ErrorState
      action={
        presentation.retryable && onRetry ? (
          <Button onClick={onRetry} size="sm" variant="secondary">
            Try again
          </Button>
        ) : undefined
      }
      description={presentation.description}
      referenceId={presentation.referenceId}
      title={presentation.title}
    />
  );
}
