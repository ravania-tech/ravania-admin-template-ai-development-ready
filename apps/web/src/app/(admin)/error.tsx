"use client";
import { Button } from "@/components/atoms/Button";
import { ErrorState } from "@/components/molecules/ErrorState";
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorState
      action={<Button onClick={reset}>Try again</Button>}
      description="The page could not be loaded. Try again, or contact an administrator if the problem continues."
      referenceId={error.digest}
      title="Unable to load this page"
    />
  );
}
