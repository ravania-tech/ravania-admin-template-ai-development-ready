import {
  Blocks,
  ClipboardList,
  Gauge,
  History,
  KeyRound,
  MonitorCog,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
} from "lucide-react";

import type { NavigationGroup, NavigationItem } from "@/types/navigation";

export const navigationGroups: NavigationGroup[] = [
  {
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: Gauge,
        permission: "dashboard.read",
      },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Users", href: "/users", icon: Users, permission: "users.read" },
      {
        label: "Roles",
        href: "/roles",
        icon: ShieldCheck,
        permission: "roles.read",
      },
      {
        label: "Permissions",
        href: "/permissions",
        icon: KeyRound,
        permission: "permissions.read",
      },
      {
        label: "Settings",
        href: "/settings",
        icon: Settings,
        permission: "settings.read",
      },
    ],
  },
  {
    label: "Governance",
    items: [
      {
        label: "Audit Logs",
        href: "/audit-logs",
        icon: ClipboardList,
        permission: "audit_logs.read",
      },
      { label: "Change Log", href: "/change-log", icon: History },
    ],
  },
  {
    label: "System",
    items: [
      {
        label: "System Overview",
        href: "/settings/system-overview",
        icon: MonitorCog,
        permission: "dashboard.read",
      },
      {
        label: "UI Kit",
        href: "/design-system",
        icon: Blocks,
        permission: "ui_kit.read",
      },
    ],
  },
  {
    label: "Account",
    items: [{ label: "Profile", href: "/profile", icon: UserCircle }],
  },
];

export const navigationItems: NavigationItem[] = navigationGroups.flatMap(
  (group) => group.items,
);

type CanAccess = (permission?: string) => boolean;

function canAccessNavigationItem(item: NavigationItem, can: CanAccess) {
  return (
    can(item.permission) &&
    (!item.permissionAny ||
      item.permissionAny.some((permission) => can(permission)))
  );
}

export function navigationForAccess(can: CanAccess) {
  return navigationItems.filter((item) => canAccessNavigationItem(item, can));
}

export function navigationGroupsForAccess(can: CanAccess) {
  return navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canAccessNavigationItem(item, can)),
    }))
    .filter((group) => group.items.length > 0);
}

export function activeNavigationHref(
  pathname: string,
  items: NavigationItem[] = navigationItems,
) {
  return items
    .flatMap((item) =>
      [item.href, ...(item.activePaths ?? [])]
        .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
        .map((path) => ({ href: item.href, matchedPath: path })),
    )
    .sort(
      (left, right) => right.matchedPath.length - left.matchedPath.length,
    )[0]?.href;
}
