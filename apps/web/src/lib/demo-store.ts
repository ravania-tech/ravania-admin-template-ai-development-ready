import type { AppSetting, AuditLog, Permission, Role, User } from "@/types/api";

const DEMO_STORE_KEY = "admin_template.demo.fixtures.v1";
const timestamp = "2026-01-15T08:00:00.000Z";

export type DemoFixtures = {
  initialized_at: string;
  revision: number;
  users: User[];
  roles: Role[];
  permissions: Permission[];
  settings: AppSetting[];
  audit_logs: AuditLog[];
  user_roles: Record<string, string[]>;
  role_permissions: Record<string, string[]>;
};

const permissionNames = [
  "dashboard.read",
  "users.read",
  "users.create",
  "users.update",
  "users.delete",
  "users.roles.update",
  "roles.read",
  "roles.create",
  "roles.update",
  "roles.delete",
  "roles.permissions.update",
  "permissions.read",
  "settings.read",
  "settings.update",
  "audit_logs.read",
  "sessions.read",
  "sessions.revoke",
  "profile.password.update",
  "ui_kit.read",
];

function defaultFixtures(): DemoFixtures {
  const permissions = permissionNames.map<Permission>((name, index) => {
    const [resource, action] = name.split(".", 2);
    return {
      id: `permission-${index + 1}`,
      name,
      resource,
      action,
      description: `${action.replaceAll("_", " ")} access for ${resource.replaceAll("_", " ")}.`,
      created_at: timestamp,
      updated_at: timestamp,
    };
  });
  const roles: Role[] = [
    {
      id: "role-super-admin",
      name: "super_admin",
      display_name: "Super Admin",
      description: "Full access to all current and future capabilities.",
      is_system: true,
      is_assignable: true,
      status: "active",
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: "role-admin",
      name: "admin",
      display_name: "Admin",
      description:
        "Operational administration without protected system control.",
      is_system: true,
      is_assignable: true,
      status: "active",
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: "role-viewer",
      name: "viewer",
      display_name: "Viewer",
      description: "Read-only workspace access.",
      is_system: true,
      is_assignable: true,
      status: "active",
      created_at: timestamp,
      updated_at: timestamp,
    },
  ];
  const users: User[] = [
    {
      id: "demo-super-admin",
      name: "Demo Administrator",
      email: "demo@example.com",
      status: "active",
      last_login_at: new Date().toISOString(),
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: "demo-operations",
      name: "Operations Lead",
      email: "operations@example.com",
      status: "active",
      last_login_at: timestamp,
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: "demo-viewer",
      name: "Read Only User",
      email: "viewer@example.com",
      status: "inactive",
      created_at: timestamp,
      updated_at: timestamp,
    },
  ];
  return {
    initialized_at: new Date().toISOString(),
    revision: 1,
    users,
    roles,
    permissions,
    settings: [
      {
        id: "setting-app-name",
        key: "app.name",
        value: "Admin Workspace",
        description: "Application display name.",
        is_public: true,
        value_type: "string",
        is_secret: false,
        version: 1,
        created_at: timestamp,
        updated_at: timestamp,
      },
    ],
    audit_logs: [
      {
        id: "audit-1",
        actor_name: "Demo Administrator",
        actor_email: "demo@example.com",
        action: "auth.login",
        resource_type: "users",
        resource_id: "demo-super-admin",
        object_label: "demo@example.com",
        created_at: new Date().toISOString(),
      },
      {
        id: "audit-2",
        actor_name: "Operations Lead",
        actor_email: "operations@example.com",
        action: "users.roles.update",
        resource_type: "users",
        resource_id: "demo-viewer",
        object_label: "viewer@example.com",
        created_at: timestamp,
      },
    ],
    user_roles: {
      "demo-super-admin": ["role-super-admin"],
      "demo-operations": ["role-admin"],
      "demo-viewer": ["role-viewer"],
    },
    role_permissions: {
      "role-super-admin": permissions.map((permission) => permission.id),
      "role-admin": permissions
        .filter(
          (permission) =>
            !["users.delete", "roles.delete"].includes(permission.name),
        )
        .map((permission) => permission.id),
      "role-viewer": permissions
        .filter((permission) => permission.action === "read")
        .map((permission) => permission.id),
    },
  };
}

export function ensureDemoFixtures() {
  if (typeof window !== "undefined" && !localStorage.getItem(DEMO_STORE_KEY)) {
    resetDemoFixtures();
  }
}

export function readDemoFixtures() {
  ensureDemoFixtures();
  const stored =
    typeof window === "undefined" ? null : localStorage.getItem(DEMO_STORE_KEY);
  if (!stored) {
    return defaultFixtures();
  }
  try {
    return JSON.parse(stored) as DemoFixtures;
  } catch {
    resetDemoFixtures();
    return defaultFixtures();
  }
}

export function writeDemoFixtures(fixtures: DemoFixtures) {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.setItem(
    DEMO_STORE_KEY,
    JSON.stringify({ ...fixtures, revision: fixtures.revision + 1 }),
  );
  window.dispatchEvent(new CustomEvent("admin-template:demo-change"));
}

export function resetDemoFixtures() {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(defaultFixtures()));
  window.dispatchEvent(new CustomEvent("admin-template:demo-reset"));
}

export function isBrowserDemoMode() {
  return process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}
