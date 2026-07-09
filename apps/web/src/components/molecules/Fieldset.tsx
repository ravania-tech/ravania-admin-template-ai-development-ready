import type { FieldsetHTMLAttributes, HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Fieldset({
  className,
  ...props
}: FieldsetHTMLAttributes<HTMLFieldSetElement>) {
  return (
    <fieldset
      className={cn("rounded-lg border border-border p-4", className)}
      {...props}
    />
  );
}

export function Legend({
  className,
  ...props
}: HTMLAttributes<HTMLLegendElement>) {
  return (
    <legend
      className={cn("px-1 text-sm font-semibold text-foreground", className)}
      {...props}
    />
  );
}
