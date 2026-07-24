import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type AlertTone = "neutral" | "success" | "warning" | "danger" | "info";

const toneClasses: Record<AlertTone, string> = {
  neutral: "border-border bg-surface text-foreground",
  success: "border-success/25 bg-success/10 text-success",
  warning: "border-warning/25 bg-warning/10 text-warning",
  danger: "border-danger/25 bg-danger/10 text-danger",
  info: "border-info/25 bg-info/10 text-info",
};

type AlertProps = HTMLAttributes<HTMLDivElement> & {
  tone?: AlertTone;
};

export function Alert({ className, tone = "neutral", ...props }: AlertProps) {
  return (
    <div
      role="status"
      className={cn(
        "rounded-md border px-4 py-3 text-sm font-medium",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}

export function AlertTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("font-semibold", className)} {...props} />;
}

export function AlertDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("mt-1 leading-6 opacity-90", className)} {...props} />
  );
}
