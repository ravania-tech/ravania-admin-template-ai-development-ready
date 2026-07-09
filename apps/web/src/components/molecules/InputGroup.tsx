import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type InputGroupProps = HTMLAttributes<HTMLDivElement> & {
  prefix?: ReactNode;
  suffix?: ReactNode;
};

export function InputGroup({
  className,
  prefix,
  suffix,
  children,
  ...props
}: InputGroupProps) {
  return (
    <div
      className={cn(
        "flex min-h-11 w-full items-center overflow-hidden rounded-md border border-border-strong bg-surface shadow-sm transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15",
        className,
      )}
      {...props}
    >
      {prefix ? (
        <div className="flex h-full items-center border-r border-border px-3 text-sm text-muted-foreground">
          {prefix}
        </div>
      ) : null}
      <div className="min-w-0 flex-1 [&_input]:border-0 [&_input]:shadow-none [&_input]:focus:border-transparent">
        {children}
      </div>
      {suffix ? (
        <div className="flex h-full items-center border-l border-border px-3 text-sm text-muted-foreground">
          {suffix}
        </div>
      ) : null}
    </div>
  );
}
