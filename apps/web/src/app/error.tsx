"use client";
import { Button } from "@/components/atoms/Button";
import { ErrorPageTemplate } from "@/components/templates/ErrorPageTemplate";
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorPageTemplate
      description="The workspace could not complete this request."
      title="Something went wrong"
      action={<Button onClick={reset}>Try again</Button>}
    />
  );
}
