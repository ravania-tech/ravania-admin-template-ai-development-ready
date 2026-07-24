"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Check, Copy, Plus, Save, ShieldCheck, UserPlus } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";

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
import { ResourceState } from "@/components/molecules/ResourceState";
import { useToast } from "@/components/molecules/Toast";
import { ResourceListTemplate } from "@/components/templates/ResourceListTemplate";
import { useAuthSession } from "@/hooks/useAuthSession";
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
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selected, setSelected] = useState<User | null>(null);
  const [statusTarget, setStatusTarget] = useState<User | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [newUserRoles, setNewUserRoles] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [userResult, roleResult] = await Promise.all([
      listUsers({ pageSize: 100, sort: "-created_at" }),
      listRoles({ pageSize: 100, sort: "name" }),
    ]);
    setUsers(userResult.items);
    setRoles(
      roleResult.items.filter(
        (role) => role.is_assignable && role.status === "active",
      ),
    );
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      listUsers({ pageSize: 100, sort: "-created_at" }),
      listRoles({ pageSize: 100, sort: "name" }),
    ])
      .then(([userResult, roleResult]) => {
        if (!active) return;
        setUsers(userResult.items);
        setRoles(
          roleResult.items.filter(
            (role) => role.is_assignable && role.status === "active",
          ),
        );
      })
      .catch((value) => {
        if (active) setError(message(value, "Unable to load users."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function openAccess(user: User) {
    setError("");
    try {
      setSelectedRoles((await listUserRoles(user.id)).map((role) => role.id));
      setSelected(user);
    } catch (value) {
      setError(message(value, "Unable to load access."));
    }
  }

  async function saveAccess() {
    if (!selected) return;
    setSaving(true);
    try {
      await replaceUserRoles(selected.id, selectedRoles);
      setSelected(null);
      toast({ title: "Access updated", tone: "success" });
    } catch (value) {
      setError(message(value, "Unable to save roles."));
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus() {
    if (!statusTarget) return;
    setSaving(true);
    try {
      await updateUser(statusTarget.id, {
        status: statusTarget.status === "active" ? "inactive" : "active",
      });
      await load();
      setStatusTarget(null);
      toast({ title: "User status updated", tone: "success" });
    } catch (value) {
      setError(message(value, "Unable to update user."));
    } finally {
      setSaving(false);
    }
  }

  async function submitUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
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
      await load();
      toast({ title: "User provisioned", tone: "success" });
    } catch (value) {
      setError(message(value, "Unable to provision user."));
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
        row.original.last_login_at
          ? formatDate(row.original.last_login_at)
          : "Never",
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => rowActions(row.original),
    },
  ];

  return (
    <div className="space-y-4">
      <ResourceState error={error} loading={loading} />
      <ResourceListTemplate
        action={
          can("users.create") ? (
            <Button onClick={() => setCreating(true)}>
              <Plus aria-hidden className="h-4 w-4" />
              New user
            </Button>
          ) : null
        }
        columns={columns}
        data={users}
        description="Manage internal accounts, roles, and account status."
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
        searchKeys={["name", "email", "status"]}
        title="Users"
      />
      <Dialog onOpenChange={setCreating} open={creating}>
        <DialogContent scrollable>
          <DialogHeader>
            <DialogTitle>Provision user</DialogTitle>
            <DialogDescription>
              Create an account and assign its initial access.
            </DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={submitUser}>
            <Field id="user-name" label="Name">
              <Input id="user-name" name="name" required />
            </Field>
            <Field id="user-email" label="Email">
              <Input id="user-email" name="email" required type="email" />
            </Field>
            <RoleChoices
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
        onOpenChange={(open) => !open && setSelected(null)}
        open={selected != null}
      >
        <DialogContent scrollable>
          <DialogHeader>
            <DialogTitle>Manage access</DialogTitle>
            <DialogDescription>
              Assign roles to {selected?.name}.
            </DialogDescription>
          </DialogHeader>
          <RoleChoices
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
        onOpenChange={(open) => !open && setStatusTarget(null)}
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
          <ConfirmDialogFooter>
            <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
            <ConfirmDialogAction onClick={() => void toggleStatus()}>
              {saving ? "Saving…" : "Confirm"}
            </ConfirmDialogAction>
          </ConfirmDialogFooter>
        </ConfirmDialogContent>
      </ConfirmDialog>
    </div>
  );
}

function RoleChoices({
  roles,
  selected,
  setSelected,
}: {
  roles: Role[];
  selected: string[];
  setSelected: (value: string[]) => void;
}) {
  return (
    <fieldset className="grid gap-2">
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

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function message(value: unknown, fallback: string) {
  return value instanceof Error ? value.message : fallback;
}
