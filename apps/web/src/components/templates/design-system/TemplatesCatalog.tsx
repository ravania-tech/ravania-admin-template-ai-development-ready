"use client";

import { Button } from "@/components/atoms/Button";
import { DraftRecoveryBanner } from "@/components/molecules/AuthoringSafetyDialogs";
import { FormActions } from "@/components/molecules/FormActions";
import { FormField } from "@/components/molecules/FormField";
import { Input } from "@/components/atoms/Input";
import { ResourceDetailTemplate } from "@/components/templates/ResourceDetailTemplate";
import {
  AuthoringSection,
  ResourceAuthoringTemplate,
} from "@/components/templates/ResourceAuthoringTemplate";
import { ResourceFormTemplate } from "@/components/templates/ResourceFormTemplate";
import { SplitPanelTemplate } from "@/components/templates/SplitPanelTemplate";
import { WizardPageTemplate } from "@/components/templates/WizardPageTemplate";
import {
  ComponentExample,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

export function TemplatesCatalog() {
  return (
    <ShowcasePage
      description="Page-level layouts for consistent admin workflows."
      title="Templates"
    >
      <section className="space-y-4">
        <ComponentExample title="Detail template">
          <ResourceDetailTemplate
            description="Standard object inspection layout."
            title="Record details"
          >
            <p className="text-sm text-muted-foreground">
              Detail content is placed inside a consistent card frame.
            </p>
          </ResourceDetailTemplate>
        </ComponentExample>

        <ComponentExample title="Form template">
          <ResourceFormTemplate
            description="Use this for create and edit workflows."
            title="Edit record"
          >
            <div className="space-y-4">
              <FormField htmlFor="template-name" label="Name">
                <Input id="template-name" />
              </FormField>
              <FormActions>
                <Button variant="secondary">Cancel</Button>
                <Button>Save</Button>
              </FormActions>
            </div>
          </ResourceFormTemplate>
        </ComponentExample>

        <ComponentExample title="Wizard and split panel">
          <div className="space-y-6">
            <WizardPageTemplate
              currentStep={1}
              description="Use for multi-step setup flows."
              steps={[
                { label: "Details", description: "Basic information" },
                { label: "Access", description: "Permissions and roles" },
                { label: "Review", description: "Confirm changes" },
              ]}
              title="Setup wizard"
            >
              <p className="text-sm text-muted-foreground">
                Wizard content appears here.
              </p>
            </WizardPageTemplate>
            <SplitPanelTemplate
              sidebar={
                <p className="text-sm text-muted-foreground">
                  Panel navigation
                </p>
              }
            >
              <div className="rounded-lg border border-border bg-surface p-4">
                Split panel content
              </div>
            </SplitPanelTemplate>
          </div>
        </ComponentExample>

        <ComponentExample title="Long-form authoring workspace">
          <div className="rounded-lg border border-border bg-background p-4">
            <ResourceAuthoringTemplate
              actions={
                <>
                  <Button variant="secondary">Save draft</Button>
                  <Button>Publish</Button>
                </>
              }
              breadcrumbs={[{ label: "Records", href: "#" }, { label: "Edit" }]}
              description="Use section navigation, recovery, and persistent actions for long operational forms."
              embedded
              modeLabel="Edit mode"
              recovery={
                <DraftRecoveryBanner
                  onDiscard={() => undefined}
                  onRestore={() => undefined}
                  savedAt={1_786_035_600_000}
                  stale={false}
                />
              }
              sections={[
                { id: "authoring-basics", label: "Basics", state: "complete" },
                { id: "authoring-governance", label: "Governance" },
              ]}
              statusLabel="Local draft"
              title="Edit governed record"
            >
              <AuthoringSection
                description="Required identity and ownership fields."
                id="authoring-basics"
                title="Basics"
              >
                <FormField htmlFor="authoring-name" label="Name" required>
                  <Input id="authoring-name" required />
                </FormField>
              </AuthoringSection>
              <AuthoringSection
                description="Review controls before publishing."
                id="authoring-governance"
                title="Governance"
              >
                <p className="text-sm text-muted-foreground">
                  Project modules can add validation, approval, and evidence
                  fields here.
                </p>
              </AuthoringSection>
            </ResourceAuthoringTemplate>
          </div>
        </ComponentExample>
      </section>
    </ShowcasePage>
  );
}
