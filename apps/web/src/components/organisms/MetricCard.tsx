import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Card } from "@/components/atoms/Card";
import { cn } from "@/lib/utils";

type MetricCardProps = {
  label: string;
  value: string;
  icon?: LucideIcon;
  change?: string;
  changeTone?: "neutral" | "success" | "warning" | "danger" | "info";
  footer?: ReactNode;
  className?: string;
};

export function MetricCard({
  label,
  value,
  icon: Icon,
  change,
  changeTone = "neutral",
  footer,
  className,
}: MetricCardProps) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-muted-foreground uppercase">
            {label}
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
        </div>
        {Icon ? (
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
            <Icon aria-hidden className="h-5 w-5" />
          </div>
        ) : null}
      </div>
      {change || footer ? (
        <div className="mt-5 flex items-center justify-between gap-3">
          {change ? <Badge tone={changeTone}>{change}</Badge> : <span />}
          {footer ? (
            <div className="text-xs text-muted-foreground">{footer}</div>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
