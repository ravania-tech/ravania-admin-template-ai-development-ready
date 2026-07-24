import { Activity, ShieldCheck, Users } from "lucide-react";

import {
  AreaChartCard,
  BarChartCard,
  DonutChartCard,
  LineChartCard,
  RadialChartCard,
  Sparkline,
} from "@/components/organisms/ChartWidgets";
import {
  KpiGrid,
  SystemHealthCard,
  TopItemsList,
} from "@/components/organisms/DashboardWidgets";
import {
  ComponentExample,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

const series = [
  { label: "Mon", value: 18 },
  { label: "Tue", value: 32 },
  { label: "Wed", value: 24 },
  { label: "Thu", value: 41 },
  { label: "Fri", value: 36 },
];

export function ChartsCatalog() {
  return (
    <ShowcasePage
      description="Composable charts and widgets for operational dashboards."
      title="Charts"
    >
      <div className="space-y-4">
        <KpiGrid
          items={[
            { label: "Users", value: "128", change: "+12%", icon: Users },
            { label: "Events", value: "2.4k", change: "+18%", icon: Activity },
            { label: "Roles", value: "6", change: "stable", icon: ShieldCheck },
            { label: "Uptime", value: "99.9%", change: "+0.1%" },
          ]}
        />
        <section className="grid gap-4 xl:grid-cols-2">
          <LineChartCard data={series} title="Line chart" />
          <AreaChartCard data={series} title="Area chart" />
          <BarChartCard data={series} title="Bar chart" />
          <DonutChartCard data={series} title="Donut chart" />
          <RadialChartCard data={series} title="Radial chart" />
          <ComponentExample title="Dashboard widgets">
            <div className="grid gap-4">
              <SystemHealthCard />
              <TopItemsList
                items={[
                  { label: "Workspace", value: "62%" },
                  { label: "Settings", value: "21%", tone: "info" },
                  { label: "Audit Logs", value: "17%", tone: "warning" },
                ]}
              />
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <span className="text-sm font-medium">Sparkline</span>
                <Sparkline data={series} />
              </div>
            </div>
          </ComponentExample>
        </section>
      </div>
    </ShowcasePage>
  );
}
