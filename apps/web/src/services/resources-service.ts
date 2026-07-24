import {
  isBrowserDemoMode,
  readDemoFixtures,
  writeDemoFixtures,
} from "@/lib/demo-store";
import { apiClient } from "@/services/api-client";
import type {
  AppSetting,
  AuditLog,
  DashboardSummary,
  ListResult,
  Permission,
  ProvisionedUser,
  Role,
  Session,
  User,
} from "@/types/api";

export type ListOptions = {
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
};

function listPath(path: string, options: ListOptions = {}) {
  const params = new URLSearchParams();
  if (options.page) params.set("page", String(options.page));
  if (options.pageSize) params.set("page_size", String(options.pageSize));
  if (options.search) params.set("search", options.search);
  if (options.sort) params.set("sort", options.sort);
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

function demoList<T>(items: T[]): ListResult<T> {
  return {
    items,
    total: items.length,
    page: 1,
    page_size: Math.max(items.length, 1),
  };
}

export async function listUsers(options?: ListOptions) {
  if (isBrowserDemoMode()) return demoList(readDemoFixtures().users);
  return apiClient<ListResult<User>>(listPath("/users", options));
}

export async function provisionUser(input: {
  email: string;
  name: string;
  status?: string;
  role_ids: string[];
}) {
  if (!isBrowserDemoMode()) {
    return apiClient<ProvisionedUser>("/users/provision", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }
  const fixtures = readDemoFixtures();
  const now = new Date().toISOString();
  const user: User = {
    id: crypto.randomUUID(),
    email: input.email.trim().toLowerCase(),
    name: input.name.trim(),
    status: input.status ?? "active",
    created_at: now,
    updated_at: now,
  };
  fixtures.users.unshift(user);
  fixtures.user_roles[user.id] = input.role_ids;
  fixtures.audit_logs.unshift({
    id: crypto.randomUUID(),
    actor_name: "Demo Administrator",
    action: "users.provision",
    resource_type: "users",
    resource_id: user.id,
    object_label: user.email,
    created_at: now,
  });
  writeDemoFixtures(fixtures);
  return { user, temporary_password: "Demo-Password-2026!" };
}

export async function updateUser(
  id: string,
  input: { name?: string; status?: string },
) {
  if (!isBrowserDemoMode()) {
    return apiClient<User>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  }
  const fixtures = readDemoFixtures();
  const index = fixtures.users.findIndex((user) => user.id === id);
  if (index < 0) throw new Error("User not found.");
  fixtures.users[index] = {
    ...fixtures.users[index],
    ...input,
    updated_at: new Date().toISOString(),
  };
  writeDemoFixtures(fixtures);
  return fixtures.users[index];
}

export async function listUserRoles(id: string) {
  if (!isBrowserDemoMode()) return apiClient<Role[]>(`/users/${id}/roles`);
  const fixtures = readDemoFixtures();
  const ids = fixtures.user_roles[id] ?? [];
  return fixtures.roles.filter((role) => ids.includes(role.id));
}

export async function replaceUserRoles(id: string, roleIds: string[]) {
  if (!isBrowserDemoMode()) {
    return apiClient<Role[]>(`/users/${id}/roles`, {
      method: "PUT",
      body: JSON.stringify({ role_ids: roleIds }),
    });
  }
  const fixtures = readDemoFixtures();
  fixtures.user_roles[id] = roleIds;
  writeDemoFixtures(fixtures);
  return fixtures.roles.filter((role) => roleIds.includes(role.id));
}

export async function listRoles(options?: ListOptions) {
  if (isBrowserDemoMode()) return demoList(readDemoFixtures().roles);
  return apiClient<ListResult<Role>>(listPath("/roles", options));
}

export async function createRole(input: {
  name: string;
  display_name: string;
  description: string;
}) {
  if (!isBrowserDemoMode()) {
    return apiClient<Role>("/roles", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }
  const fixtures = readDemoFixtures();
  const now = new Date().toISOString();
  const role: Role = {
    id: crypto.randomUUID(),
    ...input,
    is_system: false,
    is_assignable: true,
    status: "active",
    created_at: now,
    updated_at: now,
  };
  fixtures.roles.push(role);
  fixtures.role_permissions[role.id] = [];
  writeDemoFixtures(fixtures);
  return role;
}

export async function listRolePermissions(id: string) {
  if (!isBrowserDemoMode()) {
    return apiClient<Permission[]>(`/roles/${id}/permissions`);
  }
  const fixtures = readDemoFixtures();
  const ids = fixtures.role_permissions[id] ?? [];
  return fixtures.permissions.filter((permission) =>
    ids.includes(permission.id),
  );
}

export async function replaceRolePermissions(
  id: string,
  permissionIds: string[],
) {
  if (!isBrowserDemoMode()) {
    return apiClient<Permission[]>(`/roles/${id}/permissions`, {
      method: "PUT",
      body: JSON.stringify({ permission_ids: permissionIds }),
    });
  }
  const fixtures = readDemoFixtures();
  fixtures.role_permissions[id] = permissionIds;
  writeDemoFixtures(fixtures);
  return fixtures.permissions.filter((permission) =>
    permissionIds.includes(permission.id),
  );
}

export async function listPermissions(options?: ListOptions) {
  if (isBrowserDemoMode()) return demoList(readDemoFixtures().permissions);
  return apiClient<ListResult<Permission>>(listPath("/permissions", options));
}

export async function listSettings(options?: ListOptions) {
  if (isBrowserDemoMode()) return demoList(readDemoFixtures().settings);
  return apiClient<ListResult<AppSetting>>(listPath("/settings", options));
}

export async function upsertSetting(input: {
  key: string;
  value: unknown;
  description: string;
  is_public: boolean;
  value_type: AppSetting["value_type"];
  is_secret: boolean;
}) {
  if (!isBrowserDemoMode()) {
    return apiClient<AppSetting>("/settings", {
      method: "PUT",
      body: JSON.stringify(input),
    });
  }
  const fixtures = readDemoFixtures();
  const existing = fixtures.settings.find(
    (setting) => setting.key === input.key,
  );
  const now = new Date().toISOString();
  const setting: AppSetting = existing
    ? {
        ...existing,
        ...input,
        version: existing.version + 1,
        updated_at: now,
      }
    : {
        id: crypto.randomUUID(),
        ...input,
        version: 1,
        created_at: now,
        updated_at: now,
      };
  fixtures.settings = [
    setting,
    ...fixtures.settings.filter((item) => item.key !== input.key),
  ];
  writeDemoFixtures(fixtures);
  return setting;
}

export async function listAuditLogs(options?: ListOptions) {
  if (isBrowserDemoMode()) return demoList(readDemoFixtures().audit_logs);
  return apiClient<ListResult<AuditLog>>(listPath("/audit-logs", options));
}

export async function getDashboardSummary() {
  if (!isBrowserDemoMode()) {
    return apiClient<DashboardSummary>("/dashboard");
  }
  const fixtures = readDemoFixtures();
  return {
    active_users: fixtures.users.filter((user) => user.status === "active")
      .length,
    assignable_roles: fixtures.roles.filter((role) => role.is_assignable)
      .length,
    audit_events_24h: fixtures.audit_logs.length,
    readiness: "ready",
    recent_audit_events: fixtures.audit_logs.slice(0, 8),
  };
}

export function listSessions() {
  if (isBrowserDemoMode()) {
    return Promise.resolve<Session[]>([
      {
        id: "demo-session",
        ip_address: "127.0.0.1",
        user_agent: "Demo browser",
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 3_600_000).toISOString(),
      },
    ]);
  }
  return apiClient<Session[]>("/auth/sessions");
}

export function revokeSession(id: string) {
  if (isBrowserDemoMode()) return Promise.resolve();
  return apiClient<void>(`/auth/sessions/${id}`, { method: "DELETE" });
}

export function changePassword(currentPassword: string, newPassword: string) {
  if (isBrowserDemoMode()) return Promise.resolve();
  return apiClient<void>("/auth/password", {
    method: "PUT",
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
    }),
  });
}
