"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Check, Copy, Plus, Save, ShieldCheck, UserPlus } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Checkbox } from "@/components/atoms/Checkbox";
import { Input } from "@/components/atoms/Input";
import { Label } from "@/components/atoms/Label";
import {
  ConfirmDialog,
  ConfirmDialogAction,
  ConfirmDialogCancel,
  ConfirmDialogContent,
  ConfirmDialogDescription,
  ConfirmDialogFooter,
  ConfirmDialogHeader,
  ConfirmDialogTitle,
} from "@/components/molecules/ConfirmDialog";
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
import { DisplayDateTime } from "@/components/molecules/DisplayDateTime";
import { SearchSelect } from "@/components/molecules/SearchSelect";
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
import {
  listRoles,
  listUserRoles,
  listUsers,
  provisionUser,
  replaceUserRoles,
  updateUser,
} from "@/services/resources-service";
import type { Role, User } from "@/types/api";

export function UsersTemplate() {
  const { toast } = useToast();
  const { can } = useAuthSession();
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [draftStatus, setDraftStatus] = useState("");
  const [draftRole, setDraftRole] = useState("");
  const userList = useServerResourceList(listUsers, {
    initialSort: "-created_at",
    allowedSorts: ["created_at", "email", "name", "status", "last_login_at"],
    filters: { status: statusFilter, role_id: roleFilter },
  });
  const [roles, setRoles] = useState<Role[]>([]);
  const [selected, setSelected] = useState<User | null>(null);
  const [statusTarget, setStatusTarget] = useState<User | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [newUserRoles, setNewUserRoles] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [rolesLoading, setRolesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [formError, setFormError] = useState<unknown>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status") ?? "";
    const role = params.get("role_id") ?? "";
    const timer = window.setTimeout(() => {
      setStatusFilter(status);
      setDraftStatus(status);
      setRoleFilter(role);
      setDraftRole(role);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let active = true;
    listRoles({ pageSize: 100, sort: "name" })
      .then((roleResult) => {
        if (!active) return;
        setRoles(
          roleResult.items.filter(
            (role) => role.is_assignable && role.status === "active",
          ),
        );
      })
      .catch((value) => {
        if (active) setLoadError(value);
      })
      .finally(() => {
        if (active) setRolesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function openAccess(user: User) {
    setLoadError(null);
    setFormError(null);
    try {
      setSelectedRoles((await listUserRoles(user.id)).map((role) => role.id));
      setSelected(user);
    } catch (value) {
      setLoadError(value);
    }
  }

  async function saveAccess() {
    if (!selected) return;
    setSaving(true);
    setFormError(null);
    try {
      await replaceUserRoles(selected.id, selectedRoles);
      setSelected(null);
      toast({ title: "Access updated", tone: "success" });
    } catch (value) {
      setFormError(value);
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus() {
    if (!statusTarget) return;
    setSaving(true);
    setFormError(null);
    try {
      await updateUser(statusTarget.id, {
        status: statusTarget.status === "active" ? "inactive" : "active",
      });
      userList.refresh();
      setStatusTarget(null);
      toast({ title: "User status updated", tone: "success" });
    } catch (value) {
      setFormError(value);
    } finally {
      setSaving(false);
    }
  }

  async function submitUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    const data = new FormData(event.currentTarget);
    try {
      const result = await provisionUser({
        email: String(data.get("email")),
        name: String(data.get("name")),
        role_ids: newUserRoles,
      });
      setCreating(false);
      setNewUserRoles([]);
      setTemporaryPassword(result.temporary_password);
      userList.refresh();
      toast({ title: "User provisioned", tone: "success" });
    } catch (value) {
      setFormError(value);
    } finally {
      setSaving(false);
    }
  }

  const rowActions = (user: User) => (
    <div className="flex flex-wrap justify-end gap-2">
      {can("users.roles.update") ? (
        <Button
          onClick={() => void openAccess(user)}
          size="sm"
          variant="secondary"
        >
          <ShieldCheck aria-hidden className="h-4 w-4" />
          Access
        </Button>
      ) : null}
      {can("users.update") ? (
        <Button
          onClick={() => setStatusTarget(user)}
          size="sm"
          variant={user.status === "active" ? "warning" : "secondary"}
        >
          {user.status === "active" ? "Disable" : "Enable"}
        </Button>
      ) : null}
    </div>
  );

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "name",
      header: "User",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="text-sm text-muted-foreground">{row.original.email}</p>
        </div>
      ),
    },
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
      accessorKey: "last_login_at",
      header: "Last seen",
      cell: ({ row }) =>
        row.original.last_login_at ? (
          <DisplayDateTime value={row.original.last_login_at} />
        ) : (
          "Never"
        ),
    },
    {
      id: "actions",
      enableSorting: false,
      header: "Actions",
      cell: ({ row }) => rowActions(row.original),
    },
  ];

  return (
    <div className="space-y-4">
      <ResourceState
        error={loadError || userList.error}
        loading={rolesLoading || userList.loading}
      />
      <ResourceListTemplate
        action={
          can("users.create") ? (
            <Button
              onClick={() => {
                setFormError(null);
                setCreating(true);
              }}
            >
              <Plus aria-hidden className="h-4 w-4" />
              New user
            </Button>
          ) : null
        }
        columns={columns}
        controlledSearch={{
          value: userList.search,
          onChange: userList.setSearch,
          placeholder: "Search users",
        }}
        data={userList.data.items}
        description="Manage internal accounts, roles, and account status."
        filterToolbarProps={{
          advancedDirty:
            draftStatus !== statusFilter || draftRole !== roleFilter,
          advancedDescription:
            "Filter accounts by lifecycle status and assigned role.",
          advancedFilters: (
            <div className="grid gap-4 md:grid-cols-2">
              <Field id="user-status-filter" label="Status">
                <Select
                  onValueChange={(value) =>
                    setDraftStatus(value === "all" ? "" : value)
                  }
                  value={draftStatus || "all"}
                >
                  <SelectTrigger id="user-status-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field id="user-role-filter" label="Role">
                <SearchSelect
                  ariaLabel="Filter by role"
                  id="user-role-filter"
                  onValueChange={setDraftRole}
                  options={roles.map((role) => ({
                    label: role.display_name,
                    value: role.id,
                    description: role.name,
                  }))}
                  placeholder="All roles"
                  value={draftRole}
                />
              </Field>
            </div>
          ),
          activeFilterItems: [
            ...(statusFilter
              ? [
                  {
                    key: "status",
                    label: `Status: ${statusFilter}`,
                    onRemove: () => {
                      setStatusFilter("");
                      setDraftStatus("");
                      userList.setPage(1);
                    },
                  },
                ]
              : []),
            ...(roleFilter
              ? [
                  {
                    key: "role_id",
                    label: `Role: ${roles.find((role) => role.id === roleFilter)?.display_name ?? roleFilter}`,
                    onRemove: () => {
                      setRoleFilter("");
                      setDraftRole("");
                      userList.setPage(1);
                    },
                  },
                ]
              : []),
          ],
          onApply: () => {
            setStatusFilter(draftStatus);
            setRoleFilter(draftRole);
            userList.setPage(1);
          },
          onCancel: () => {
            setDraftStatus(statusFilter);
            setDraftRole(roleFilter);
          },
          onResetAdvanced: () => {
            setDraftStatus("");
            setDraftRole("");
          },
          onResetAll: () => {
            setDraftStatus("");
            setDraftRole("");
            setStatusFilter("");
            setRoleFilter("");
            userList.setSearch("");
          },
        }}
        mobileCard={(user) => (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-sm break-all text-muted-foreground">
                  {user.email}
                </p>
              </div>
              <Badge tone={user.status === "active" ? "success" : "warning"}>
                {user.status}
              </Badge>
            </div>
            {rowActions(user)}
          </div>
        )}
        serverPagination={{
          page: userList.page,
          pageSize: userList.pageSize,
          total: userList.data.total,
          onPageChange: userList.setPage,
          onPageSizeChange: userList.setPageSize,
        }}
        serverSorting={{
          sorting: userList.sorting,
          onSortingChange: userList.setSorting,
        }}
        title="Users"
      />
      <Dialog
        onOpenChange={(open) => {
          setCreating(open);
          setFormError(null);
        }}
        open={creating}
      >
        <DialogContent scrollable>
          <DialogHeader>
            <DialogTitle>Provision user</DialogTitle>
            <DialogDescription>
              Create an account and assign its initial access.
            </DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={submitUser}>
            <FormErrorFeedback
              error={formError}
              fieldId={(field) =>
                ({
                  email: "user-email",
                  name: "user-name",
                  role_ids: "user-role-choices",
                })[field] ?? field
              }
            />
            <Field id="user-name" label="Name">
              <Input id="user-name" name="name" required />
            </Field>
            <Field id="user-email" label="Email">
              <Input id="user-email" name="email" required type="email" />
            </Field>
            <RoleChoices
              id="user-role-choices"
              roles={roles}
              selected={newUserRoles}
              setSelected={setNewUserRoles}
            />
            <DialogFooter>
              <Button
                disabled={!newUserRoles.length}
                loading={saving}
                type="submit"
              >
                <UserPlus aria-hidden className="h-4 w-4" />
                Provision user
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
        <DialogContent scrollable>
          <DialogHeader>
            <DialogTitle>Manage access</DialogTitle>
            <DialogDescription>
              Assign roles to {selected?.name}.
            </DialogDescription>
          </DialogHeader>
          <FormErrorFeedback
            error={formError}
            fieldId={(field) =>
              field === "role_ids" ? "user-access-roles" : field
            }
          />
          <RoleChoices
            id="user-access-roles"
            roles={roles}
            selected={selectedRoles}
            setSelected={setSelectedRoles}
          />
          <DialogFooter>
            <Button loading={saving} onClick={() => void saveAccess()}>
              <Save aria-hidden className="h-4 w-4" />
              Save roles
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        onOpenChange={(open) => !open && setTemporaryPassword("")}
        open={Boolean(temporaryPassword)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Temporary password</DialogTitle>
            <DialogDescription>
              Shown once. Share it through an approved secure channel.
            </DialogDescription>
          </DialogHeader>
          <Input readOnly value={temporaryPassword} />
          <DialogFooter>
            <Button
              onClick={() => {
                void navigator.clipboard.writeText(temporaryPassword);
                toast({ title: "Password copied", tone: "success" });
              }}
            >
              <Copy aria-hidden className="h-4 w-4" />
              Copy
            </Button>
            <Button
              onClick={() => setTemporaryPassword("")}
              variant="secondary"
            >
              <Check aria-hidden className="h-4 w-4" />
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
          setFormError(null);
        }}
        open={statusTarget != null}
      >
        <ConfirmDialogContent>
          <ConfirmDialogHeader>
            <ConfirmDialogTitle>
              {statusTarget?.status === "active"
                ? "Disable user?"
                : "Enable user?"}
            </ConfirmDialogTitle>
            <ConfirmDialogDescription>
              This changes whether {statusTarget?.name} can access the
              application.
            </ConfirmDialogDescription>
          </ConfirmDialogHeader>
          <FormErrorFeedback error={formError} />
          <ConfirmDialogFooter>
            <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
            <ConfirmDialogAction
              onClick={(event) => {
                event.preventDefault();
                void toggleStatus();
              }}
            >
              {saving ? "Saving…" : "Confirm"}
            </ConfirmDialogAction>
          </ConfirmDialogFooter>
        </ConfirmDialogContent>
      </ConfirmDialog>
    </div>
  );
}

function RoleChoices({
  id,
  roles,
  selected,
  setSelected,
}: {
  id?: string;
  roles: Role[];
  selected: string[];
  setSelected: (value: string[]) => void;
}) {
  return (
    <fieldset className="grid gap-2" id={id} tabIndex={-1}>
      <legend className="mb-1 text-sm font-medium">Roles</legend>
      {roles.map((role) => (
        <Label
          className="flex min-h-11 items-start gap-2 rounded-md border border-border p-3 font-normal"
          key={role.id}
        >
          <Checkbox
            checked={selected.includes(role.id)}
            onCheckedChange={(checked) =>
              setSelected(
                checked
                  ? [...selected, role.id]
                  : selected.filter((id) => id !== role.id),
              )
            }
          />
          <span>
            <span className="block font-medium">{role.display_name}</span>
            <span className="text-xs text-muted-foreground">{role.name}</span>
          </span>
        </Label>
      ))}
    </fieldset>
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
