import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { Badge } from "@/components/atoms/Badge";
import { CodeBlock } from "@/components/molecules/CodeBlock";
import { PageHeader } from "@/components/molecules/PageHeader";

export function ShowcasePage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6">
      <PageHeader description={description} title={title} />
      {children}
    </div>
  );
}

export function ComponentExample({
  title,
  description,
  children,
  code,
  status = "stable",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  code?: string;
  status?: "stable" | "beta";
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{title}</CardTitle>
            {description ? (
              <CardDescription>{description}</CardDescription>
            ) : null}
          </div>
          <Badge tone={status === "stable" ? "success" : "warning"}>
            {status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border border-border bg-surface-muted p-4">
          {children}
        </div>
        {code ? <CodeBlock code={code} /> : null}
      </CardContent>
    </Card>
  );
}

export function PropsTable({
  rows,
}: {
  rows: Array<{ prop: string; type: string; note: string }>;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-[160px_180px_1fr] border-b border-border bg-surface-muted px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        <span>Prop</span>
        <span>Type</span>
        <span>Usage</span>
      </div>
      <div className="divide-y divide-border">
        {rows.map((row) => (
          <div
            className="grid grid-cols-[160px_180px_1fr] px-4 py-3 text-sm"
            key={row.prop}
          >
            <code className="font-mono text-primary">{row.prop}</code>
            <code className="font-mono text-muted-foreground">{row.type}</code>
            <span>{row.note}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
