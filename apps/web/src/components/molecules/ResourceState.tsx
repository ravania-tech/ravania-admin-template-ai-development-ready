import { FormErrorFeedback } from "@/components/molecules/FormErrorFeedback";

type ResourceStateProps = {
  error?: unknown;
  loading?: boolean;
  title?: string;
  onRetry?: () => void;
};

export function ResourceState({
  error,
  loading,
  title = "Unable to load data",
  onRetry,
}: ResourceStateProps) {
  if (loading) {
    return (
      <div
        aria-live="polite"
        className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted-foreground"
      >
        Loading data…
      </div>
    );
  }
  if (error) {
    return <FormErrorFeedback error={error} onRetry={onRetry} title={title} />;
  }
  return null;
}
