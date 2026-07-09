import {
  Blocks,
  ClipboardList,
  Gauge,
  KeyRound,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
} from "lucide-react";

import type { NavigationItem } from "@/types/navigation";

export const navigationItems: NavigationItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: Gauge },
  { label: "UI Kit", href: "/design-system", icon: Blocks },
  { label: "Users", href: "/users", icon: Users },
  { label: "Roles", href: "/roles", icon: ShieldCheck },
  { label: "Permissions", href: "/permissions", icon: KeyRound },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Audit Logs", href: "/audit-logs", icon: ClipboardList },
  { label: "Profile", href: "/profile", icon: UserCircle },
];
