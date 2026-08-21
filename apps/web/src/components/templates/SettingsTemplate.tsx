"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Checkbox } from "@/components/atoms/Checkbox";
import { Input } from "@/components/atoms/Input";
import { Label } from "@/components/atoms/Label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/molecules/Dialog";
import { FormErrorFeedback } from "@/components/molecules/FormErrorFeedback";
import { ResourceState } from "@/components/molecules/ResourceState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/molecules/Select";
import { useToast } from "@/components/molecules/Toast";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useServerResourceList } from "@/hooks/useServerResourceList";
import { listSettings, upsertSetting } from "@/services/resources-service";
import type { AppSetting } from "@/types/api";

export function SettingsTemplate() {
  const { toast } = useToast();
  const { can } = useAuthSession();
  const list = useServerResourceList(listSettings, {
    initialSort: "key",
    allowedSorts: ["created_at", "key"],
  });
  const [editing, setEditing] = useState<AppSetting | null | undefined>();
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<unknown>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    const data = new FormData(event.currentTarget);
    const valueType = String(
      data.get("value_type"),
    ) as AppSetting["value_type"];
    try {
      await upsertSetting({
        key: String(data.get("key")),
        value: parseValue(String(data.get("value")), valueType),
        description: String(data.get("description")),
        is_public: data.get("is_public") === "on",
        value_type: valueType,
        is_secret: data.get("is_secret") === "on",
      });
      list.refresh();
      setEditing(undefined);
      toast({ title: "Setting saved", tone: "success" });
    } catch (value) {
      setFormError(value);
    } finally {
      setSaving(false);
    }
  }

  const columns: ColumnDef<AppSetting>[] = [
    {
      accessorKey: "key",
      header: "Key",
      cell: ({ row }) => (
        <button
          className="font-mono text-sm font-medium text-primary hover:underline"
          onClick={() => {
            setFormError(null);
            setEditing(row.original);
          }}
          type="button"
        >
          {row.original.key}
        </button>
      ),
    },
    {
      accessorKey: "value",
      enableSorting: false,
      header: "Value",
      cell: ({ row }) =>
        row.original.is_secret ? (
          <span className="text-muted-foreground">••••••••</span>
        ) : (
          <span className="line-clamp-2 max-w-md">
            {JSON.stringify(row.original.value)}
          </span>
        ),
    },
    {
      accessorKey: "value_type",
      enableSorting: false,
      header: "Type",
      cell: ({ row }) => (
        <Badge tone="neutral">{row.original.value_type}</Badge>
      ),
    },
    {
      id: "visibility",
      enableSorting: false,
      header: "Visibility",
      cell: ({ row }) => (
        <Badge tone={row.original.is_public ? "info" : "neutral"}>
          {row.original.is_public ? "Public" : "Server"}
        </Badge>
      ),
    },
    { accessorKey: "version", enableSorting: false, header: "Version" },
  ];

  return (
    <div className="space-y-4">
      <ResourceState
        error={list.error}
        loading={list.loading}
        onRetry={list.refresh}
      />
      <ResourceListTemplate
        action={
          can("settings.update") ? (
            <Button
              onClick={() => {
                setFormError(null);
                setEditing(null);
              }}
            >
              <Plus aria-hidden className="h-4 w-4" />
              Add setting
            </Button>
          ) : null
        }
        columns={columns}
        controlledSearch={{
          value: list.search,
          onChange: list.setSearch,
          placeholder: "Search settings",
        }}
        data={list.data.items}
        description="Manage typed application configuration without embedding project-specific rules."
        serverPagination={{
          page: list.page,
          pageSize: list.pageSize,
          total: list.data.total,
          onPageChange: list.setPage,
          onPageSizeChange: list.setPageSize,
        }}
        serverSorting={{
          sorting: list.sorting,
          onSortingChange: list.setSorting,
        }}
        title="Settings"
      />
      <Dialog
        onOpenChange={(open) => {
          if (!open) setEditing(undefined);
          setFormError(null);
        }}
        open={editing !== undefined}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit setting" : "Add setting"}
            </DialogTitle>
            <DialogDescription>
              Secret values are masked after they are saved.
            </DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={submit}>
            <FormErrorFeedback
              error={formError}
              fieldId={(field) =>
                ({
                  description: "setting-description",
                  key: "setting-key",
                  value: "setting-value",
                  value_type: "setting-type",
                })[field] ?? field
              }
            />
            <Field id="setting-key" label="Key">
              <Input
                defaultValue={editing?.key}
                id="setting-key"
                name="key"
                pattern="[a-z0-9_.-]+"
                readOnly={Boolean(editing)}
                required
              />
            </Field>
            <Field id="setting-value" label="Value">
              <Input
                defaultValue={
                  editing?.is_secret ? "" : serializeValue(editing?.value)
                }
                id="setting-value"
                name="value"
                required
              />
            </Field>
            <Field id="setting-type" label="Type">
              <Select
                defaultValue={editing?.value_type ?? "string"}
                name="value_type"
              >
                <SelectTrigger id="setting-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["string", "number", "boolean", "object", "array"].map(
                    (type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </Field>
            <Field id="setting-description" label="Description">
              <Input
                defaultValue={editing?.description}
                id="setting-description"
                name="description"
              />
            </Field>
            <Label className="flex items-center gap-2 font-normal">
              <Checkbox defaultChecked={editing?.is_public} name="is_public" />
              Public setting
            </Label>
            <Label className="flex items-center gap-2 font-normal">
              <Checkbox defaultChecked={editing?.is_secret} name="is_secret" />
              Secret value
            </Label>
            <DialogFooter>
              <Button loading={saving} type="submit">
                Save setting
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function parseValue(value: string, type: AppSetting["value_type"]) {
  if (type === "string") return value;
  if (type === "number") return Number(value);
  if (type === "boolean") return value === "true";
  return JSON.parse(value);
}

function serializeValue(value: unknown) {
  return typeof value === "string" ? value : JSON.stringify(value ?? "");
}
