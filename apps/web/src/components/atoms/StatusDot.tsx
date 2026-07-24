import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type StatusTone = "neutral" | "success" | "warning" | "danger" | "info";

const toneClasses: Record<StatusTone, string> = {
  neutral: "bg-muted",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
};

type StatusDotProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: StatusTone;
};

export function StatusDot({
  className,
  tone = "neutral",
  ...props
}: StatusDotProps) {
  return (
    <span
      className={cn(
        "inline-block h-2 w-2 rounded-full",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
