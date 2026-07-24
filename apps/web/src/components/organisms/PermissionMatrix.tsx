"use client";

import { Checkbox } from "@/components/atoms/Checkbox";
import { Label } from "@/components/atoms/Label";
import { Card } from "@/components/atoms/Card";

export type PermissionGroup = {
  resource: string;
  permissions: Array<{
    key: string;
    label: string;
    checked?: boolean;
    disabled?: boolean;
  }>;
};

type PermissionMatrixProps = {
  groups: PermissionGroup[];
};

export function PermissionMatrix({ groups }: PermissionMatrixProps) {
  return (
    <Card className="overflow-hidden">
      <div className="grid min-w-[720px] grid-cols-[220px_1fr] border-b border-border bg-surface-muted px-4 py-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        <span>Resource</span>
        <span>Permissions</span>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[720px] divide-y divide-border">
          {groups.map((group) => (
            <div
              className="grid grid-cols-[220px_1fr] gap-4 px-4 py-4"
              key={group.resource}
            >
              <p className="text-sm font-medium text-foreground">
                {group.resource}
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {group.permissions.map((permission) => (
                  <Label
                    className="flex items-center gap-2 text-sm font-normal"
                    key={permission.key}
                  >
                    <Checkbox
                      checked={permission.checked}
                      disabled={permission.disabled}
                      onCheckedChange={() => undefined}
                    />
                    {permission.label}
                  </Label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
