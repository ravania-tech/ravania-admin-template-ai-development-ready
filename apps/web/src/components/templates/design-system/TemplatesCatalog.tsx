import { Button } from "@/components/atoms/Button";
import { FormActions } from "@/components/molecules/FormActions";
import { FormField } from "@/components/molecules/FormField";
import { Input } from "@/components/atoms/Input";
import { ResourceDetailTemplate } from "@/components/templates/ResourceDetailTemplate";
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
      </section>
    </ShowcasePage>
  );
}
