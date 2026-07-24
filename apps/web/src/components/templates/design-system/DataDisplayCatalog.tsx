import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  Layers3,
  ListChecks,
  Users,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/atoms/Avatar";
import { Badge } from "@/components/atoms/Badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { Progress } from "@/components/atoms/Progress";
import { StatusDot } from "@/components/atoms/StatusDot";
import { DescriptionList } from "@/components/molecules/DescriptionList";
import { ListGroup, ListGroupItem } from "@/components/molecules/ListGroup";
import { ActivityTimeline } from "@/components/organisms/ActivityTimeline";
import { MetricCard } from "@/components/organisms/MetricCard";
import {
  ComponentExample,
  PropsTable,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

const timelineItems = [
  {
    title: "Record created",
    description: "Initial information was captured by an operator.",
    time: "09:15",
    tone: "success" as const,
  },
  {
    title: "Review assigned",
    description: "A reviewer was added for the next operational step.",
    time: "10:20",
    tone: "info" as const,
  },
  {
    title: "Waiting for confirmation",
    description: "The record is paused until supporting details are complete.",
    time: "11:05",
    tone: "warning" as const,
  },
];

const statusRows = [
  { label: "Active", value: "128", tone: "success" as const },
  { label: "Pending", value: "32", tone: "warning" as const },
  { label: "Blocked", value: "8", tone: "danger" as const },
  { label: "Archived", value: "54", tone: "neutral" as const },
];

const boardColumns = [
  {
    label: "New",
    tone: "info" as const,
    items: ["Intake review", "Data cleanup", "Owner assignment"],
  },
  {
    label: "In progress",
    tone: "warning" as const,
    items: ["Policy check", "Document review"],
  },
  {
    label: "Done",
    tone: "success" as const,
    items: ["Access update", "Final verification"],
  },
];

const calendarDays = [
  { day: "Mon", count: 4 },
  { day: "Tue", count: 7 },
  { day: "Wed", count: 2 },
  { day: "Thu", count: 5 },
  { day: "Fri", count: 8 },
  { day: "Sat", count: 1 },
  { day: "Sun", count: 0 },
];

export function DataDisplayCatalog() {
  return (
    <ShowcasePage
      description="Compact display patterns for operational records, statuses, timelines, summaries, and lightweight planning previews."
      title="Data Display"
    >
      <section className="grid gap-4 xl:grid-cols-2">
        <ComponentExample
          code={`import { MetricCard } from "@/components";`}
          description="Use metric cards for concise top-level operational summaries."
          title="Metric strip"
        >
          <div className="grid gap-3 md:grid-cols-3">
            <MetricCard
              change="+12%"
              changeTone="success"
              icon={ClipboardList}
              label="Open records"
              value="248"
            />
            <MetricCard
              change="18 due"
              changeTone="warning"
              icon={Clock3}
              label="Pending review"
              value="36"
            />
            <MetricCard
              change="Stable"
              changeTone="info"
              icon={CheckCircle2}
              label="Completed"
              value="1,284"
            />
          </div>
        </ComponentExample>

        <ComponentExample
          description="Avatar stacks and ownership indicators for collaboration-heavy screens."
          title="Avatar group and ownership"
        >
          <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Review team
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Show ownership without expanding the full user list.
              </p>
            </div>
            <div className="flex items-center">
              {["AR", "BL", "CM", "DN"].map((name, index) => (
                <Avatar
                  className="-ml-2 ring-2 ring-surface first:ml-0"
                  key={name}
                >
                  <AvatarFallback
                    className={index % 2 ? "bg-accent" : undefined}
                  >
                    {name}
                  </AvatarFallback>
                </Avatar>
              ))}
              <Badge className="ml-3" tone="primary">
                +8
              </Badge>
            </div>
          </div>
        </ComponentExample>

        <ComponentExample
          description="Status rows combine semantic dots, counts, and scan-friendly labels."
          title="Status list"
        >
          <ListGroup>
            {statusRows.map((row) => (
              <ListGroupItem
                className="flex items-center justify-between gap-3"
                key={row.label}
              >
                <span className="flex items-center gap-2">
                  <StatusDot tone={row.tone} />
                  <span className="font-medium text-foreground">
                    {row.label}
                  </span>
                </span>
                <span className="text-muted-foreground">{row.value}</span>
              </ListGroupItem>
            ))}
          </ListGroup>
        </ComponentExample>

        <ComponentExample
          code={`import { DescriptionList } from "@/components";`}
          description="Use description lists for detail panels and record metadata."
          title="Description grid"
        >
          <DescriptionList
            items={[
              { term: "Record ID", description: "REC-2026-0018" },
              { term: "Owner", description: "Operations Admin" },
              {
                term: "Priority",
                description: <Badge tone="warning">Medium</Badge>,
              },
              { term: "Updated", description: "Today at 11:20" },
            ]}
          />
        </ComponentExample>

        <ComponentExample
          description="Timeline variants are useful for audit trails, approval history, and operational progress."
          title="Activity timeline"
        >
          <ActivityTimeline items={timelineItems} />
        </ComponentExample>

        <ComponentExample
          description="Use compact progress rows when several completion states need comparison."
          title="Progress breakdown"
        >
          <div className="space-y-4">
            {[
              ["Profile completeness", 84],
              ["Required documents", 62],
              ["Review checklist", 45],
            ].map(([label, value]) => (
              <div className="space-y-2" key={label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{label}</span>
                  <span className="text-muted-foreground">{value}%</span>
                </div>
                <Progress value={Number(value)} />
              </div>
            ))}
          </div>
        </ComponentExample>

        <ComponentExample
          description="A lightweight planning board preview without drag-and-drop behavior."
          title="Board preview"
        >
          <div className="grid gap-3 md:grid-cols-3">
            {boardColumns.map((column) => (
              <Card className="bg-surface-muted" key={column.label}>
                <CardHeader className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm">{column.label}</CardTitle>
                    <Badge tone={column.tone}>{column.items.length}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 p-3 pt-0">
                  {column.items.map((item) => (
                    <div
                      className="rounded-md border border-border bg-surface px-3 py-2 text-sm shadow-sm"
                      key={item}
                    >
                      {item}
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </ComponentExample>

        <ComponentExample
          description="Static calendar density preview for planning cards and dashboards."
          title="Calendar preview"
        >
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((item) => (
              <div
                className="rounded-md border border-border bg-surface p-3 text-center"
                key={item.day}
              >
                <p className="text-xs font-semibold text-muted-foreground uppercase">
                  {item.day}
                </p>
                <p className="mt-2 text-lg font-semibold text-foreground">
                  {item.count}
                </p>
              </div>
            ))}
          </div>
        </ComponentExample>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <PropsTable
          rows={[
            {
              prop: "MetricCard",
              type: "organism",
              note: "Use for KPI strips and dashboard summaries.",
            },
            {
              prop: "DescriptionList",
              type: "molecule",
              note: "Use for record details, profile metadata, and review summaries.",
            },
            {
              prop: "ActivityTimeline",
              type: "organism",
              note: "Use for status history, audit context, and workflow progress.",
            },
            {
              prop: "StatusDot + Badge",
              type: "composition",
              note: "Use semantic tone for status, not arbitrary colors.",
            },
          ]}
        />
        <Card>
          <CardHeader>
            <CardTitle>Usage rules</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm leading-6 text-muted-foreground">
              <li className="flex gap-3">
                <Users
                  aria-hidden
                  className="mt-1 h-4 w-4 shrink-0 text-primary"
                />
                Keep ownership visible but compact on list and detail screens.
              </li>
              <li className="flex gap-3">
                <ListChecks
                  aria-hidden
                  className="mt-1 h-4 w-4 shrink-0 text-primary"
                />
                Use semantic tones consistently for status and priority.
              </li>
              <li className="flex gap-3">
                <Layers3
                  aria-hidden
                  className="mt-1 h-4 w-4 shrink-0 text-primary"
                />
                Use board previews for planning summaries, not complex workflow
                logic.
              </li>
              <li className="flex gap-3">
                <CalendarDays
                  aria-hidden
                  className="mt-1 h-4 w-4 shrink-0 text-primary"
                />
                Use calendar previews for density summaries before adding a full
                calendar.
              </li>
              <li className="flex gap-3">
                <FileText
                  aria-hidden
                  className="mt-1 h-4 w-4 shrink-0 text-primary"
                />
                Prefer description lists over free-form paragraphs for metadata.
              </li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </ShowcasePage>
  );
}
