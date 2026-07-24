import {
  Blocks,
  ClipboardList,
  Gauge,
  History,
  KeyRound,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
} from "lucide-react";

import type { NavigationItem } from "@/types/navigation";

export const navigationItems: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: Gauge,
    permission: "dashboard.read",
  },
  {
    label: "Users",
    href: "/users",
    icon: Users,
    permission: "users.read",
  },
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
  {
    label: "Audit Logs",
    href: "/audit-logs",
    icon: ClipboardList,
    permission: "audit_logs.read",
  },
  {
    label: "UI Kit",
    href: "/design-system",
    icon: Blocks,
    permission: "ui_kit.read",
  },
  { label: "Change log", href: "/change-log", icon: History },
  { label: "Profile", href: "/profile", icon: UserCircle },
];
