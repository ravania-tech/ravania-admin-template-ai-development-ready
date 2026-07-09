import { Plus } from "lucide-react";

import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { EmptyState } from "@/components/molecules/EmptyState";
import { PageHeader } from "@/components/molecules/PageHeader";

type Column = {
  label: string;
  value: string;
};

type ResourcePageTemplateProps = {
  title: string;
  description?: string;
  actionLabel?: string;
  columns: Column[];
};

export function ResourcePageTemplate({
  title,
  description,
  actionLabel,
  columns,
}: ResourcePageTemplateProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        action={
          actionLabel ? (
            <Button>
              <Plus aria-hidden className="h-4 w-4" />
              {actionLabel}
            </Button>
          ) : null
        }
        description={description}
        title={title}
      />
      <Card className="overflow-hidden">
        <div className="grid min-w-[720px] grid-cols-3 border-b border-border bg-surface-muted px-4 py-3 text-sm font-medium text-muted-foreground">
          {columns.map((column) => (
            <span key={column.label}>{column.label}</span>
          ))}
        </div>
        <div className="min-w-[720px] px-4 py-8">
          <EmptyState
            description="Records will appear here when they are available."
            title={`No ${title.toLowerCase()} records`}
          />
        </div>
      </Card>
    </div>
  );
}
