import type { ReactNode } from "react";

import { Card } from "@/components/atoms/Card";

export function KeyValueTable({
  rows,
}: {
  rows: Array<{ label: string; value: ReactNode }>;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="divide-y divide-border">
        {rows.map((row) => (
          <div
            className="grid gap-2 px-4 py-3 text-sm sm:grid-cols-3"
            key={row.label}
          >
            <span className="font-medium text-muted-foreground">
              {row.label}
            </span>
            <span className="sm:col-span-2">{row.value}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
