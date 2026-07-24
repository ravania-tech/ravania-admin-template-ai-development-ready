"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Plus, Save } from "lucide-react";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { Input } from "@/components/atoms/Input";
import { Textarea } from "@/components/atoms/Textarea";
import { DescriptionList } from "@/components/molecules/DescriptionList";
import { EmptyState } from "@/components/molecules/EmptyState";
import { ErrorState } from "@/components/molecules/ErrorState";
import { FormActions } from "@/components/molecules/FormActions";
import { FormField } from "@/components/molecules/FormField";
import { LoadingState } from "@/components/molecules/LoadingState";
import { ActivityTimeline } from "@/components/organisms/ActivityTimeline";
import { ResourceDetailTemplate } from "@/components/templates/ResourceDetailTemplate";
import { ResourceFormTemplate } from "@/components/templates/ResourceFormTemplate";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { SplitPanelTemplate } from "@/components/templates/SplitPanelTemplate";
import { WizardPageTemplate } from "@/components/templates/WizardPageTemplate";
import {
  ComponentExample,
  PropsTable,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

type RecordRow = {
  name: string;
  status: "Active" | "Pending" | "Archived";
  owner: string;
  updated: string;
};

const records: RecordRow[] = [
  {
    name: "Access review",
    status: "Active",
    owner: "Admin Team",
    updated: "Today",
  },
  {
    name: "Policy check",
    status: "Pending",
    owner: "Operations",
    updated: "Yesterday",
  },
  {
    name: "Data cleanup",
    status: "Archived",
    owner: "Support",
    updated: "Jul 7",
  },
];

const columns: ColumnDef<RecordRow>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <span className="font-medium text-foreground">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const tone =
        row.original.status === "Active"
          ? "success"
          : row.original.status === "Pending"
            ? "warning"
            : "neutral";

      return <Badge tone={tone}>{row.original.status}</Badge>;
    },
  },
  {
    accessorKey: "owner",
    header: "Owner",
  },
  {
    accessorKey: "updated",
    header: "Updated",
  },
];

export function ApplicationPatternsCatalog() {
  return (
    <ShowcasePage
      description="Page-level implementation patterns for common admin workflows and operational states."
      title="Application Patterns"
    >
      <section className="grid gap-4">
        <ComponentExample
          code={`import { ResourceListTemplate } from "@/components";`}
          description="Use this pattern for searchable resource pages with standard actions."
          title="Resource list page"
        >
          <div className="rounded-lg border border-border bg-background p-4">
            <ResourceListTemplate
              action={
                <Button>
                  <Plus aria-hidden className="h-4 w-4" />
                  New record
                </Button>
              }
              columns={columns}
              data={records}
              description="Search, filter, review, and act on records from one screen."
              emptyDescription="Records will appear when data is available."
              emptyTitle="No records"
              searchKeys={["name", "owner", "status"]}
              title="Records"
            />
          </div>
        </ComponentExample>

        <section className="grid gap-4 xl:grid-cols-2">
          <ComponentExample
            code={`import { ResourceFormTemplate, FormField } from "@/components";`}
            description="Use for create and edit screens with clear actions."
            title="Create or edit form"
          >
            <div className="rounded-lg border border-border bg-background p-4">
              <ResourceFormTemplate
                description="Keep form sections short and validation-friendly."
                title="Create record"
              >
                <div className="space-y-4">
                  <FormField htmlFor="pattern-name" label="Name">
                    <Input id="pattern-name" placeholder="Record name" />
                  </FormField>
                  <FormField htmlFor="pattern-owner" label="Owner">
                    <Input id="pattern-owner" placeholder="Owner" />
                  </FormField>
                  <FormField htmlFor="pattern-notes" label="Notes">
                    <Textarea id="pattern-notes" placeholder="Add context" />
                  </FormField>
                  <FormActions>
                    <Button variant="secondary">Cancel</Button>
                    <Button>
                      <Save aria-hidden className="h-4 w-4" />
                      Save
                    </Button>
                  </FormActions>
                </div>
              </ResourceFormTemplate>
            </div>
          </ComponentExample>

          <ComponentExample
            code={`import { ResourceDetailTemplate, DescriptionList } from "@/components";`}
            description="Use for read-heavy detail pages with metadata and actions."
            title="Detail page"
          >
            <div className="rounded-lg border border-border bg-background p-4">
              <ResourceDetailTemplate
                action={<Button variant="secondary">Edit</Button>}
                description="Show identity, status, ownership, and recent activity."
                title="Record detail"
              >
                <div className="space-y-4">
                  <DescriptionList
                    items={[
                      {
                        term: "Status",
                        description: <Badge tone="success">Active</Badge>,
                      },
                      { term: "Owner", description: "Admin Team" },
                      { term: "Updated", description: "Today at 11:20" },
                    ]}
                  />
                  <ActivityTimeline
                    items={[
                      {
                        title: "Updated",
                        description: "Record metadata changed.",
                        time: "11:20",
                        tone: "info",
                      },
                      {
                        title: "Reviewed",
                        description: "Review completed by an admin.",
                        time: "10:40",
                        tone: "success",
                      },
                    ]}
                  />
                </div>
              </ResourceDetailTemplate>
            </div>
          </ComponentExample>

          <ComponentExample
            description="Use split layouts for review workflows with persistent navigation or context."
            title="Split workspace"
          >
            <div className="rounded-lg border border-border bg-background p-4">
              <SplitPanelTemplate
                sidebar={
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-foreground">
                      Queue
                    </p>
                    {["Needs review", "Assigned", "Completed"].map((item) => (
                      <div
                        className="rounded-md border border-border bg-surface px-3 py-2 text-sm"
                        key={item}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                }
              >
                <Card className="p-5">
                  <p className="text-sm font-semibold text-foreground">
                    Review workspace
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Keep the selected item context visible while the main panel
                    shows detailed work.
                  </p>
                </Card>
              </SplitPanelTemplate>
            </div>
          </ComponentExample>

          <ComponentExample
            description="Use wizards for multi-step setup where each step has a clear boundary."
            title="Wizard flow"
          >
            <div className="rounded-lg border border-border bg-background p-4">
              <WizardPageTemplate
                currentStep={1}
                description="Guide users through setup without overloading one form."
                steps={[
                  { label: "Basics", description: "Name and ownership." },
                  {
                    label: "Rules",
                    description: "Workflow and access settings.",
                  },
                  { label: "Review", description: "Confirm before saving." },
                ]}
                title="Setup workflow"
              >
                <div className="space-y-4">
                  <FormField htmlFor="pattern-rule" label="Rule name">
                    <Input id="pattern-rule" placeholder="Review rule" />
                  </FormField>
                  <FormActions>
                    <Button variant="secondary">Back</Button>
                    <Button>Continue</Button>
                  </FormActions>
                </div>
              </WizardPageTemplate>
            </div>
          </ComponentExample>

          <ComponentExample
            description="Every admin page should have clear loading, empty, and error states."
            title="Page states"
          >
            <div className="grid gap-3 md:grid-cols-3">
              <Card className="p-4">
                <LoadingState label="Loading records" />
              </Card>
              <Card className="p-4">
                <EmptyState
                  description="Adjust filters or create the first record."
                  title="No records found"
                />
              </Card>
              <Card className="p-4">
                <ErrorState
                  description="Retry the request or contact an administrator."
                  title="Unable to load"
                />
              </Card>
            </div>
          </ComponentExample>
        </section>
      </section>

      <PropsTable
        rows={[
          {
            prop: "ResourceListTemplate",
            type: "page template",
            note: "Use for searchable resource lists with tables.",
          },
          {
            prop: "ResourceFormTemplate",
            type: "page template",
            note: "Use for create and edit forms.",
          },
          {
            prop: "ResourceDetailTemplate",
            type: "page template",
            note: "Use for read-heavy detail screens.",
          },
          {
            prop: "SplitPanelTemplate",
            type: "layout template",
            note: "Use for review and workspace pages.",
          },
          {
            prop: "WizardPageTemplate",
            type: "flow template",
            note: "Use for step-based setup or guided changes.",
          },
        ]}
      />
    </ShowcasePage>
  );
}
