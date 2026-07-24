import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/atoms/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { Progress } from "@/components/atoms/Progress";
import { StatusDot } from "@/components/atoms/StatusDot";
import { MetricCard } from "@/components/organisms/MetricCard";

type KpiItem = {
  label: string;
  value: string;
  change?: string;
  icon?: LucideIcon;
};

export function KpiGrid({ items }: { items: KpiItem[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <MetricCard
          change={item.change}
          changeTone="success"
          icon={item.icon}
          key={item.label}
          label={item.label}
          value={item.value}
        />
      ))}
    </div>
  );
}

export function SystemHealthCard() {
  const items = [
    { label: "API", value: 98, tone: "success" as const },
    { label: "Database", value: 92, tone: "success" as const },
    { label: "Queue", value: 74, tone: "warning" as const },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>System health</CardTitle>
        <CardDescription>Operational status indicators.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => (
          <div className="space-y-2" key={item.label}>
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 font-medium">
                <StatusDot tone={item.tone} />
                {item.label}
              </span>
              <span className="text-muted-foreground">{item.value}%</span>
            </div>
            <Progress value={item.value} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function TopItemsList({
  title = "Top items",
  items,
}: {
  title?: string;
  items: Array<{
    label: string;
    value: string;
    tone?: "neutral" | "success" | "warning" | "danger" | "info";
  }>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => (
          <div
            className="flex items-center justify-between gap-3"
            key={item.label}
          >
            <span className="truncate text-sm font-medium text-foreground">
              {item.label}
            </span>
            <Badge tone={item.tone ?? "neutral"}>{item.value}</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
