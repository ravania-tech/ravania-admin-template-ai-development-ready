import type { LucideIcon } from "lucide-react";

export type NavigationItem = {
  label: string;
  href: string;
  activePaths?: string[];
  icon: LucideIcon;
  permission?: string;
  permissionAny?: string[];
};

export type NavigationGroup = {
  label?: string;
  items: NavigationItem[];
};
