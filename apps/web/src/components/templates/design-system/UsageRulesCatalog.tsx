import { Badge } from "@/components/atoms/Badge";
import { CodeBlock } from "@/components/molecules/CodeBlock";
import {
  PropsTable,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

export function UsageRulesCatalog() {
  return (
    <ShowcasePage
      description="Rules that keep the admin UI kit predictable and low-regression."
      title="Usage Rules"
    >
      <div className="space-y-4">
        <PropsTable
          rows={[
            {
              prop: "variant",
              type: "string union",
              note: "Visual style for action components.",
            },
            {
              prop: "size",
              type: "sm | md | lg | icon",
              note: "Use standard sizing only.",
            },
            {
              prop: "tone",
              type: "semantic",
              note: "Use for status and feedback meaning.",
            },
            {
              prop: "asChild",
              type: "boolean",
              note: "Use for link/button composition.",
            },
            {
              prop: "className",
              type: "string",
              note: "Only for layout adjustment, not variant drift.",
            },
          ]}
        />
        <div className="rounded-lg border border-border bg-surface p-4">
          <h2 className="text-base font-semibold">Lifecycle</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="success">stable</Badge>
            <Badge tone="warning">beta</Badge>
            <Badge tone="danger">deprecated</Badge>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Add new shared components only when there is repeated usage or a
            clear admin workflow need. Update docs and examples in the same
            change.
          </p>
        </div>
        <CodeBlock
          code={`import { Button, DataTable, FormField } from "@/components";

// Prefer shared components before writing one-off markup.`}
        />
      </div>
    </ShowcasePage>
  );
}
