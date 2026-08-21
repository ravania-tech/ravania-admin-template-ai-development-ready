"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { KeyRound, Plus, Save, Search } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Checkbox } from "@/components/atoms/Checkbox";
import { Input } from "@/components/atoms/Input";
import { Label } from "@/components/atoms/Label";
import { Textarea } from "@/components/atoms/Textarea";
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
import { useToast } from "@/components/molecules/Toast";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { useAuthSession } from "@/hooks/useAuthSession";
import { useServerResourceList } from "@/hooks/useServerResourceList";
import {
  createRole,
  listPermissions,
  listRolePermissions,
  listRoles,
  replaceRolePermissions,
} from "@/services/resources-service";
import type { Permission, Role } from "@/types/api";

export function RolesTemplate() {
  const { toast } = useToast();
  const { can } = useAuthSession();
  const roleList = useServerResourceList(listRoles, {
    initialSort: "name",
    allowedSorts: ["created_at", "display_name", "name", "status"],
  });
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selected, setSelected] = useState<Role | null>(null);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [permissionSearch, setPermissionSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [permissionsLoading, setPermissionsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [formError, setFormError] = useState<unknown>(null);

  useEffect(() => {
    let active = true;
    listPermissions({ pageSize: 100, sort: "resource" })
      .then((permissionResult) => {
        if (!active) return;
        setPermissions(permissionResult.items);
      })
      .catch((value) => {
        if (active) setLoadError(value);
      })
      .finally(() => {
        if (active) setPermissionsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const groups = useMemo(() => {
    const filtered = permissions.filter((item) =>
      item.name.toLowerCase().includes(permissionSearch.toLowerCase()),
    );
    const grouped = new Map<string, Permission[]>();
    for (const item of filtered) {
      grouped.set(item.resource, [...(grouped.get(item.resource) ?? []), item]);
    }
    return Array.from(grouped.entries());
  }, [permissionSearch, permissions]);

  async function openPermissions(role: Role) {
    setLoadError(null);
    setFormError(null);
    try {
      setSelectedPermissions(
        (await listRolePermissions(role.id)).map((permission) => permission.id),
      );
      setSelected(role);
    } catch (value) {
      setLoadError(value);
    }
  }

  async function savePermissions() {
    if (!selected) return;
    setSaving(true);
    setFormError(null);
    try {
      await replaceRolePermissions(selected.id, selectedPermissions);
      setSelected(null);
      toast({ title: "Role permissions updated", tone: "success" });
    } catch (value) {
      setFormError(value);
    } finally {
      setSaving(false);
    }
  }

  async function submitRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    const data = new FormData(event.currentTarget);
    try {
      await createRole({
        name: String(data.get("name")),
        display_name: String(data.get("display_name")),
        description: String(data.get("description")),
      });
      setCreating(false);
      roleList.refresh();
      toast({ title: "Role created", tone: "success" });
    } catch (value) {
      setFormError(value);
    } finally {
      setSaving(false);
    }
  }

  const action = (role: Role) =>
    can("roles.permissions.update") ? (
      <Button
        disabled={role.name === "super_admin"}
        onClick={() => void openPermissions(role)}
        size="sm"
        variant="secondary"
      >
        <KeyRound aria-hidden className="h-4 w-4" />
        Permissions
      </Button>
    ) : null;

  const columns: ColumnDef<Role>[] = [
    {
      accessorKey: "display_name",
      header: "Role",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.display_name}</p>
          <p className="max-w-md text-sm text-muted-foreground">
            {row.original.description || row.original.name}
          </p>
        </div>
      ),
    },
    { accessorKey: "name", header: "Key" },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge tone={row.original.status === "active" ? "success" : "warning"}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: "type",
      enableSorting: false,
      header: "Type",
      cell: ({ row }) => (
        <Badge tone={row.original.is_system ? "info" : "neutral"}>
          {row.original.is_system ? "System" : "Custom"}
        </Badge>
      ),
    },
    {
      id: "actions",
      enableSorting: false,
      header: "Actions",
      cell: ({ row }) => action(row.original),
    },
  ];

  return (
    <div className="space-y-4">
      <ResourceState
        error={loadError || roleList.error}
        loading={permissionsLoading || roleList.loading}
      />
      <ResourceListTemplate
        action={
          can("roles.create") ? (
            <Button
              onClick={() => {
                setFormError(null);
                setCreating(true);
              }}
            >
              <Plus aria-hidden className="h-4 w-4" />
              New role
            </Button>
          ) : null
        }
        columns={columns}
        controlledSearch={{
          value: roleList.search,
          onChange: roleList.setSearch,
          placeholder: "Search roles",
        }}
        data={roleList.data.items}
        description="Define reusable access groups and their capabilities."
        mobileCard={(role) => (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">{role.display_name}</p>
                <p className="text-xs text-muted-foreground">{role.name}</p>
              </div>
              <Badge tone={role.is_system ? "info" : "neutral"}>
                {role.is_system ? "System" : "Custom"}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {role.description || "No description"}
            </p>
            {action(role)}
          </div>
        )}
        serverPagination={{
          page: roleList.page,
          pageSize: roleList.pageSize,
          total: roleList.data.total,
          onPageChange: roleList.setPage,
          onPageSizeChange: roleList.setPageSize,
        }}
        serverSorting={{
          sorting: roleList.sorting,
          onSortingChange: roleList.setSorting,
        }}
        title="Roles"
      />
      <Dialog
        onOpenChange={(open) => {
          setCreating(open);
          setFormError(null);
        }}
        open={creating}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New role</DialogTitle>
            <DialogDescription>
              Create a custom role, then attach permissions.
            </DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={submitRole}>
            <FormErrorFeedback
              error={formError}
              fieldId={(field) =>
                ({
                  description: "role-description",
                  display_name: "role-name",
                  name: "role-key",
                })[field] ?? field
              }
            />
            <Field id="role-key" label="Key">
              <Input
                id="role-key"
                name="name"
                pattern="[a-z0-9_.-]+"
                placeholder="workspace_operator"
                required
              />
            </Field>
            <Field id="role-name" label="Display name">
              <Input id="role-name" name="display_name" required />
            </Field>
            <Field id="role-description" label="Description">
              <Textarea id="role-description" name="description" />
            </Field>
            <DialogFooter>
              <Button loading={saving} type="submit">
                <Plus aria-hidden className="h-4 w-4" />
                Create role
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        onOpenChange={(open) => {
          if (!open) setSelected(null);
          setFormError(null);
        }}
        open={selected != null}
      >
        <DialogContent scrollable size="xl">
          <DialogHeader>
            <DialogTitle>Role permissions</DialogTitle>
            <DialogDescription>
              Choose permissions for {selected?.display_name}.
            </DialogDescription>
          </DialogHeader>
          <FormErrorFeedback
            error={formError}
            fieldId={(field) =>
              field === "permission_ids" ? "role-permission-search" : field
            }
          />
          <div className="relative">
            <Search
              aria-hidden
              className="absolute top-3 left-3 h-4 w-4 text-muted-foreground"
            />
            <Input
              aria-label="Search permissions"
              className="pl-9"
              id="role-permission-search"
              onChange={(event) => setPermissionSearch(event.target.value)}
              placeholder="Search permissions"
              value={permissionSearch}
            />
          </div>
          <div className="space-y-5">
            {groups.map(([resource, items]) => (
              <fieldset key={resource}>
                <legend className="mb-2 text-sm font-semibold capitalize">
                  {resource.replaceAll("_", " ")}
                </legend>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((permission) => (
                    <Label
                      className="flex min-h-11 items-center gap-2 rounded-md border border-border p-3 font-normal"
                      key={permission.id}
                    >
                      <Checkbox
                        checked={selectedPermissions.includes(permission.id)}
                        onCheckedChange={(checked) =>
                          setSelectedPermissions((current) =>
                            checked
                              ? [...current, permission.id]
                              : current.filter((id) => id !== permission.id),
                          )
                        }
                      />
                      <span className="text-sm break-all">
                        {permission.name}
                      </span>
                    </Label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          <DialogFooter>
            <Button loading={saving} onClick={() => void savePermissions()}>
              <Save aria-hidden className="h-4 w-4" />
              Save permissions
            </Button>
          </DialogFooter>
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
