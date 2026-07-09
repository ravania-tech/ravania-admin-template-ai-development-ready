export const dashboardMetrics = [
  { label: "Active users", value: "128", change: "+12%", tone: "success" },
  { label: "Open invites", value: "9", change: "3 expiring", tone: "warning" },
  { label: "Roles", value: "6", change: "Stable", tone: "neutral" },
  { label: "Audit events", value: "2.4k", change: "+18%", tone: "info" },
] as const;

export const activitySeries = [
  { label: "Mon", value: 18 },
  { label: "Tue", value: 29 },
  { label: "Wed", value: 24 },
  { label: "Thu", value: 38 },
  { label: "Fri", value: 31 },
  { label: "Sat", value: 16 },
  { label: "Sun", value: 22 },
];

export const recentActivities = [
  {
    title: "User role updated",
    description: "Admin User changed access level for an internal account.",
    time: "5 min ago",
    tone: "info",
  },
  {
    title: "New user invited",
    description: "An invitation was created and is waiting for acceptance.",
    time: "22 min ago",
    tone: "success",
  },
  {
    title: "Permission review pending",
    description: "One role has a permission change awaiting review.",
    time: "1 hour ago",
    tone: "warning",
  },
] as const;

export type DemoUser = {
  name: string;
  email: string;
  role: string;
  status: "Active" | "Invited" | "Suspended";
  lastSeen: string;
};

export const users: DemoUser[] = [
  {
    name: "Admin User",
    email: "admin@example.com",
    role: "Super Admin",
    status: "Active",
    lastSeen: "Today",
  },
  {
    name: "Operations Lead",
    email: "ops@example.com",
    role: "Admin",
    status: "Active",
    lastSeen: "Yesterday",
  },
  {
    name: "Read Only",
    email: "viewer@example.com",
    role: "Viewer",
    status: "Invited",
    lastSeen: "Never",
  },
];

export type DemoRole = {
  name: string;
  description: string;
  users: number;
  permissions: number;
  status: "System" | "Custom";
};

export const roles: DemoRole[] = [
  {
    name: "Super Admin",
    description: "Full access to all admin capabilities.",
    users: 1,
    permissions: 24,
    status: "System",
  },
  {
    name: "Admin",
    description: "Operational access with limited system settings.",
    users: 4,
    permissions: 17,
    status: "System",
  },
  {
    name: "Viewer",
    description: "Read-only access to dashboards and records.",
    users: 12,
    permissions: 6,
    status: "System",
  },
];

export const permissionGroups = [
  {
    resource: "Users",
    permissions: [
      { key: "users.read", label: "Read", checked: true, disabled: true },
      { key: "users.create", label: "Create", checked: true },
      { key: "users.update", label: "Update", checked: true },
      { key: "users.delete", label: "Delete" },
    ],
  },
  {
    resource: "Roles",
    permissions: [
      { key: "roles.read", label: "Read", checked: true, disabled: true },
      { key: "roles.create", label: "Create", checked: true },
      { key: "roles.update", label: "Update", checked: true },
      { key: "roles.delete", label: "Delete" },
    ],
  },
  {
    resource: "Settings",
    permissions: [
      { key: "settings.read", label: "Read", checked: true },
      { key: "settings.update", label: "Update" },
      { key: "settings.export", label: "Export" },
      { key: "settings.audit", label: "Audit" },
    ],
  },
];

export const auditEvents = [
  {
    actor: "Admin User",
    action: "updated role permissions",
    resource: "Role: Admin",
    time: "5 min ago",
    status: "info",
  },
  {
    actor: "System",
    action: "completed backup check",
    resource: "Database",
    time: "18 min ago",
    status: "success",
  },
  {
    actor: "Operations Lead",
    action: "created invitation",
    resource: "User: viewer@example.com",
    time: "42 min ago",
    status: "success",
  },
] as const;
