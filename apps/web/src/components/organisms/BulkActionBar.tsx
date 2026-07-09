import type { ReactNode } from "react";

import { Button } from "@/components/atoms/Button";

type BulkActionBarProps = {
  selectedCount: number;
  actions?: ReactNode;
  onClear?: () => void;
};

export function BulkActionBar({
  selectedCount,
  actions,
  onClear,
}: BulkActionBarProps) {
  if (selectedCount <= 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-medium text-foreground">
        {selectedCount} selected
      </p>
      <div className="flex flex-wrap gap-2">
        {actions}
        {onClear ? (
          <Button onClick={onClear} size="sm" variant="ghost">
            Clear
          </Button>
        ) : null}
      </div>
    </div>
  );
}
