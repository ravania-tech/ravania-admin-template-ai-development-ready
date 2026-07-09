import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function ButtonGroup({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-lg border border-border bg-surface p-1 shadow-sm [&>*]:rounded-md",
        className,
      )}
      role="group"
      {...props}
    />
  );
}
