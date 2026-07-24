"use client";

import {
  Archive,
  Download,
  Filter,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { Input } from "@/components/atoms/Input";
import { Separator } from "@/components/atoms/Separator";
import { Switch } from "@/components/atoms/Switch";
import { Banner } from "@/components/molecules/Banner";
import { FormActions } from "@/components/molecules/FormActions";
import { FormField } from "@/components/molecules/FormField";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/molecules/Select";
import { BulkActionBar } from "@/components/organisms/BulkActionBar";
import { FilterToolbar } from "@/components/organisms/FilterToolbar";
import { MetricCard } from "@/components/organisms/MetricCard";
import { SettingsSection } from "@/components/organisms/SettingsSection";
import {
  ComponentExample,
  PropsTable,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

export function PageSectionsCatalog() {
  return (
    <ShowcasePage
      description="Ready page fragments for dashboards, list pages, detail screens, settings, and operational workflows."
      title="Page Sections"
    >
      <section className="grid gap-4 xl:grid-cols-2">
        <ComponentExample
          code={`import { MetricCard } from "@/components";`}
          description="Use KPI strips below a page header before tables or charts."
          title="KPI strip"
        >
          <div className="grid gap-3 md:grid-cols-3">
            <MetricCard
              change="+6 today"
              changeTone="success"
              icon={Users}
              label="Active users"
              value="1,248"
            />
            <MetricCard
              change="12 waiting"
              changeTone="warning"
              icon={ShieldCheck}
              label="Approvals"
              value="84"
            />
            <MetricCard
              change="2 archived"
              changeTone="neutral"
              icon={Archive}
              label="Completed"
              value="392"
            />
          </div>
        </ComponentExample>

        <ComponentExample
          code={`import { FilterToolbar } from "@/components";`}
          description="Standard list-page toolbar with search, filters, active chips, and actions."
          title="Filter toolbar"
        >
          <FilterToolbar
            actions={
              <>
                <Button variant="secondary">
                  <Download aria-hidden className="h-4 w-4" />
                  Export
                </Button>
                <Button>
                  <Plus aria-hidden className="h-4 w-4" />
                  New record
                </Button>
              </>
            }
            activeFilters={["Status: Active", "Owner: Admin"]}
            filters={
              <>
                <Select defaultValue="active">
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="secondary">
                  <Filter aria-hidden className="h-4 w-4" />
                  More filters
                </Button>
              </>
            }
            searchPlaceholder="Search records"
          />
        </ComponentExample>

        <ComponentExample
          description="Action bars keep page commands grouped and predictable."
          title="Action toolbar"
        >
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Records</p>
              <p className="text-sm text-muted-foreground">
                Last refreshed 3 minutes ago
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary">
                <RefreshCw aria-hidden className="h-4 w-4" />
                Refresh
              </Button>
              <Button variant="secondary">
                <Download aria-hidden className="h-4 w-4" />
                Export
              </Button>
              <Button>
                <Plus aria-hidden className="h-4 w-4" />
                Add
              </Button>
            </div>
          </div>
        </ComponentExample>

        <ComponentExample
          description="Bulk action bars should appear only when selection exists."
          title="Bulk actions"
        >
          <BulkActionBar
            actions={
              <>
                <Button size="sm" variant="secondary">
                  Archive
                </Button>
                <Button size="sm" variant="danger">
                  Delete
                </Button>
              </>
            }
            onClear={() => undefined}
            selectedCount={3}
          />
        </ComponentExample>

        <ComponentExample
          description="Detail headers summarize identity, state, and next actions before metadata."
          title="Detail summary header"
        >
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>Record REC-2026-0018</CardTitle>
                    <Badge tone="success">Active</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Use this section at the top of detail pages before tabs,
                    metadata, and activity.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary">Edit</Button>
                  <Button>Approve</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 text-sm md:grid-cols-3">
                {[
                  ["Owner", "Operations Admin"],
                  ["Priority", "Medium"],
                  ["Updated", "Today at 11:20"],
                ].map(([label, value]) => (
                  <div
                    className="rounded-md border border-border p-3"
                    key={label}
                  >
                    <p className="text-xs font-semibold text-muted-foreground uppercase">
                      {label}
                    </p>
                    <p className="mt-1 font-medium text-foreground">{value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </ComponentExample>

        <ComponentExample
          description="Use summary panels for review screens and right-side page context."
          title="Summary panel"
        >
          <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
            <Card className="p-4">
              <p className="text-sm font-semibold text-foreground">
                Main content
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                The primary task area stays wider while supporting context
                remains visible in a narrow panel.
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-sm font-semibold text-foreground">Summary</p>
              <Separator className="my-3" />
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Checks</span>
                  <span className="font-medium text-foreground">8/10</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Risk</span>
                  <Badge tone="warning">Medium</Badge>
                </div>
              </div>
            </Card>
          </div>
        </ComponentExample>

        <ComponentExample
          description="Settings sections group related controls with clear titles and save actions."
          title="Settings section"
        >
          <SettingsSection
            description="Use switches and form controls in compact groups."
            title="Access defaults"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 rounded-md border border-border p-3">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Require approval
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Route sensitive updates through review.
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <FormField htmlFor="section-owner" label="Default owner">
                <Input id="section-owner" placeholder="Operations Admin" />
              </FormField>
              <FormActions>
                <Button variant="secondary">Cancel</Button>
                <Button>
                  <Save aria-hidden className="h-4 w-4" />
                  Save settings
                </Button>
              </FormActions>
            </div>
          </SettingsSection>
        </ComponentExample>

        <ComponentExample
          description="Use banners for cross-page messages that need an action."
          title="Action banner"
        >
          <Banner
            action={<Button size="sm">Review now</Button>}
            description="Use short copy and one clear action."
            title="Records need review"
          />
        </ComponentExample>
      </section>

      <PropsTable
        rows={[
          {
            prop: "MetricCard",
            type: "section primitive",
            note: "Use in KPI strips and dashboard summaries.",
          },
          {
            prop: "FilterToolbar",
            type: "list section",
            note: "Use above tables and resource lists.",
          },
          {
            prop: "BulkActionBar",
            type: "selection section",
            note: "Render only when one or more rows are selected.",
          },
          {
            prop: "SettingsSection",
            type: "settings section",
            note: "Use for grouped configuration controls.",
          },
          {
            prop: "Banner",
            type: "message section",
            note: "Use for persistent page-level action messages.",
          },
        ]}
      />
    </ShowcasePage>
  );
}
