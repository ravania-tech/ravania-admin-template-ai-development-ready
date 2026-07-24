import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/molecules/Alert";

type ResourceStateProps = {
  error?: string;
  loading?: boolean;
  title?: string;
};

export function ResourceState({
  error,
  loading,
  title = "Unable to load data",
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
    return (
      <Alert tone="danger">
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }
  return null;
}
