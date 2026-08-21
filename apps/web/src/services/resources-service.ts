import {
  isBrowserDemoMode,
  readDemoFixtures,
  writeDemoFixtures,
} from "@/lib/demo-store";
import { apiClient } from "@/services/api-client";
import type {
  AppSetting,
  AuditLog,
  SystemOverviewSummary,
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
  filters?: Record<string, string | undefined>;
};

function listPath(path: string, options: ListOptions = {}) {
  const params = new URLSearchParams();
  if (options.page) params.set("page", String(options.page));
  if (options.pageSize) params.set("page_size", String(options.pageSize));
  if (options.search) params.set("search", options.search);
  if (options.sort) params.set("sort", options.sort);
  for (const [key, value] of Object.entries(options.filters ?? {})) {
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export function demoList<T>(
  items: T[],
  options: ListOptions = {},
): ListResult<T> {
  const search = options.search?.trim().toLowerCase();
  let filtered = search
    ? items.filter((item) =>
        JSON.stringify(item).toLowerCase().includes(search),
      )
    : items;
  for (const [key, value] of Object.entries(options.filters ?? {})) {
    if (value)
      filtered = filtered.filter(
        (item) => String((item as Record<string, unknown>)[key]) === value,
      );
  }
  filtered = sortDemoItems(filtered, options.sort);
  const page = Math.max(1, options.page ?? 1);
  const pageSize = Math.max(1, options.pageSize ?? 20);
  const start = (page - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    page_size: pageSize,
  };
}

export function sortDemoItems<T>(items: T[], sort?: string) {
  if (!sort) return [...items];
  const descending = sort.startsWith("-");
  const field = descending ? sort.slice(1) : sort;
  return items
    .map((item, index) => ({ item, index }))
    .sort((left, right) => {
      const first = (left.item as Record<string, unknown>)[field];
      const second = (right.item as Record<string, unknown>)[field];
      const comparison = compareDemoScalar(first, second);
      return comparison === 0
        ? left.index - right.index
        : comparison * (descending ? -1 : 1);
    })
    .map(({ item }) => item);
}

function compareDemoScalar(left: unknown, right: unknown) {
  if (left == null && right == null) return 0;
  if (left == null) return 1;
  if (right == null) return -1;
  if (typeof left === "number" && typeof right === "number")
    return left - right;
  if (typeof left === "boolean" && typeof right === "boolean")
    return Number(left) - Number(right);
  return String(left).localeCompare(String(right), "en", {
    numeric: true,
    sensitivity: "base",
  });
}

export async function listUsers(options?: ListOptions) {
  if (isBrowserDemoMode()) {
    const fixtures = readDemoFixtures();
    const users = filterDemoUsers(fixtures.users, fixtures.user_roles, options);
    return demoList(users, {
      ...options,
      filters: { ...options?.filters, role_id: undefined },
    });
  }
  return apiClient<ListResult<User>>(listPath("/users", options));
}

export function filterDemoUsers<T extends { id: string }>(
  users: T[],
  userRoles: Record<string, string[]>,
  options?: ListOptions,
) {
  const roleID = options?.filters?.role_id;
  return roleID
    ? users.filter((user) => (userRoles[user.id] ?? []).includes(roleID))
    : users;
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
  if (isBrowserDemoMode()) return demoList(readDemoFixtures().roles, options);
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
  if (isBrowserDemoMode())
    return demoList(readDemoFixtures().permissions, options);
  return apiClient<ListResult<Permission>>(listPath("/permissions", options));
}

export async function listSettings(options?: ListOptions) {
  if (isBrowserDemoMode())
    return demoList(readDemoFixtures().settings, options);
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
  if (isBrowserDemoMode())
    return demoList(readDemoFixtures().audit_logs, options);
  return apiClient<ListResult<AuditLog>>(listPath("/audit-logs", options));
}

export async function getSystemOverviewSummary() {
  if (!isBrowserDemoMode()) {
    return apiClient<SystemOverviewSummary>("/system/overview");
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
