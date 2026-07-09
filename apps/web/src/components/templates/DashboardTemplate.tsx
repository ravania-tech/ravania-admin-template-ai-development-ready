import {
  Activity,
  Blocks,
  Database,
  FileText,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { PageHeader } from "@/components/molecules/PageHeader";
import { ActivityTimeline } from "@/components/organisms/ActivityTimeline";
import { ChartCard } from "@/components/organisms/ChartCard";
import { MetricCard } from "@/components/organisms/MetricCard";
import {
  activitySeries,
  dashboardMetrics,
  recentActivities,
} from "@/config/demo-data";

const stats = [
  {
    icon: Users,
  },
  {
    icon: ShieldCheck,
  },
  {
    icon: Database,
  },
  {
    icon: Activity,
  },
];

export function DashboardTemplate() {
  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <>
            <Button asChild variant="secondary">
              <Link href="/design-system">
                <Blocks aria-hidden className="h-4 w-4" />
                UI Kit
              </Link>
            </Button>
            <Button variant="secondary">
              <FileText aria-hidden className="h-4 w-4" />
              Export
            </Button>
            <Button>
              <UserPlus aria-hidden className="h-4 w-4" />
              Invite user
            </Button>
          </>
        }
        description="Monitor access, activity, and workspace readiness from one place."
        eyebrow="Workspace"
        title="Dashboard"
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardMetrics.map((metric, index) => {
          const stat = stats[index];
          const Icon = stat.icon;
          return (
            <MetricCard
              change={metric.change}
              changeTone={metric.tone}
              icon={Icon}
              key={metric.label}
              label={metric.label}
              value={metric.value}
            />
          );
        })}
      </section>
      <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <ChartCard
          data={activitySeries}
          description="Weekly activity events across access and workspace actions."
          title="Activity trend"
        />
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest notable workspace events.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityTimeline items={recentActivities} />
          </CardContent>
        </Card>
      </section>
      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Access overview</CardTitle>
            <CardDescription>Current roles and setup state.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {["Super Admin", "Admin", "Viewer"].map((role) => (
              <div
                className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
                key={role}
              >
                <span className="text-sm font-medium text-foreground">
                  {role}
                </span>
                <Badge tone={role === "Super Admin" ? "success" : "neutral"}>
                  Ready
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Operational checklist</CardTitle>
            <CardDescription>Recommended setup items before launch.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {["Configure email sender", "Review default roles", "Enable backup monitoring"].map(
              (item, index) => (
                <div className="flex items-center gap-3" key={item}>
                  <Badge tone={index === 0 ? "warning" : "info"}>
                    {index === 0 ? "Todo" : "Review"}
                  </Badge>
                  <span className="text-sm text-foreground">{item}</span>
                </div>
              ),
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
