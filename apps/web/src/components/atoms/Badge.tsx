import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex min-h-6 items-center rounded-md px-2.5 py-0.5 text-xs font-semibold uppercase ring-1",
  {
    variants: {
      tone: {
        neutral: "bg-surface-muted text-muted-foreground ring-border",
        success: "bg-success/10 text-success ring-success/25",
        warning: "bg-warning/10 text-warning ring-warning/25",
        danger: "bg-danger/10 text-danger ring-danger/25",
        info: "bg-info/10 text-info ring-info/25",
        primary: "bg-primary/10 text-primary ring-primary/25",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  },
);

type BadgeProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ tone }), className)}
      {...props}
    />
  );
}
