import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export function Textarea({
  className,
  invalid = false,
  ...props
}: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        "min-h-28 w-full resize-y rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground shadow-sm transition-colors outline-none placeholder:text-muted disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
        invalid
          ? "border-danger focus:border-danger focus:ring-2 focus:ring-danger/15"
          : "focus:border-primary focus:ring-2 focus:ring-primary/15",
        className,
      )}
      {...props}
    />
  );
}
