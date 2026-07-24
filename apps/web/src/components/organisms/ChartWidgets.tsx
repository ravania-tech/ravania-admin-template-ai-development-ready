"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { ChartViewport } from "@/components/organisms/ChartViewport";

export type ChartDatum = {
  label: string;
  value: number;
};

type ChartWidgetProps = {
  title: string;
  description?: string;
  data: ChartDatum[];
};

function ChartFrame({
  title,
  description,
  children,
}: ChartWidgetProps & { children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>
        <div className="h-72">{children}</div>
      </CardContent>
    </Card>
  );
}

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  color: "var(--foreground)",
};

export function LineChartCard(props: ChartWidgetProps) {
  return (
    <ChartFrame {...props}>
      <ChartViewport>
        {({ width, height }) => (
          <LineChart data={props.data} height={height} width={width}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
            />
            <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} width={32} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line
              dataKey="value"
              stroke="var(--chart-1)"
              strokeWidth={2}
              type="monotone"
            />
          </LineChart>
        )}
      </ChartViewport>
    </ChartFrame>
  );
}

export function AreaChartCard(props: ChartWidgetProps) {
  return (
    <ChartFrame {...props}>
      <ChartViewport>
        {({ width, height }) => (
          <AreaChart data={props.data} height={height} width={width}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
            />
            <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} width={32} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area
              dataKey="value"
              fill="var(--chart-1)"
              fillOpacity={0.15}
              stroke="var(--chart-1)"
              strokeWidth={2}
              type="monotone"
            />
          </AreaChart>
        )}
      </ChartViewport>
    </ChartFrame>
  );
}

export function BarChartCard(props: ChartWidgetProps) {
  return (
    <ChartFrame {...props}>
      <ChartViewport>
        {({ width, height }) => (
          <BarChart data={props.data} height={height} width={width}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
            />
            <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} width={32} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="value" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
          </BarChart>
        )}
      </ChartViewport>
    </ChartFrame>
  );
}

export function DonutChartCard(props: ChartWidgetProps) {
  const colors = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
  ];
  return (
    <ChartFrame {...props}>
      <ChartViewport>
        {({ width, height }) => (
          <PieChart height={height} width={width}>
            <Tooltip contentStyle={tooltipStyle} />
            <Pie
              cx="50%"
              cy="50%"
              data={props.data}
              dataKey="value"
              innerRadius={58}
              outerRadius={92}
              paddingAngle={3}
            >
              {props.data.map((entry, index) => (
                <Cell fill={colors[index % colors.length]} key={entry.label} />
              ))}
            </Pie>
          </PieChart>
        )}
      </ChartViewport>
    </ChartFrame>
  );
}

export function RadialChartCard(props: ChartWidgetProps) {
  return (
    <ChartFrame {...props}>
      <ChartViewport>
        {({ width, height }) => (
          <RadialBarChart
            cx="50%"
            cy="50%"
            data={props.data}
            endAngle={-270}
            height={height}
            innerRadius="35%"
            outerRadius="90%"
            startAngle={90}
            width={width}
          >
            <Tooltip contentStyle={tooltipStyle} />
            <RadialBar background dataKey="value" fill="var(--chart-1)" />
          </RadialBarChart>
        )}
      </ChartViewport>
    </ChartFrame>
  );
}

export function Sparkline({ data }: { data: ChartDatum[] }) {
  return (
    <div className="h-12 w-28">
      <ChartViewport className="h-12 w-28" minHeight={48}>
        {({ width, height }) => (
          <LineChart data={data} height={height} width={width}>
            <Line
              dataKey="value"
              dot={false}
              stroke="var(--chart-1)"
              strokeWidth={2}
              type="monotone"
            />
          </LineChart>
        )}
      </ChartViewport>
    </div>
  );
}
