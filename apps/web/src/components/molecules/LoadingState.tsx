import { Spinner } from "@/components/atoms/Spinner";
import { cn } from "@/lib/utils";

type LoadingStateProps = {
  label?: string;
  className?: string;
};

export function LoadingState({
  label = "Loading",
  className,
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-40 items-center justify-center gap-2 rounded-lg border border-border bg-surface text-sm text-muted-foreground",
        className,
      )}
    >
      <Spinner />
      <span>{label}</span>
    </div>
  );
}
