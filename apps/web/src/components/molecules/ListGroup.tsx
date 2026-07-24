import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function ListGroup({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface",
        className,
      )}
      {...props}
    />
  );
}

export function ListGroupItem({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-4 py-3 text-sm", className)} {...props} />;
}
