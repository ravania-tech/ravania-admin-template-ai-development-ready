"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

import { IconButton } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import {
  activeNavigationHref,
  navigationGroupsForAccess,
} from "@/config/navigation";
import { useAuthSession } from "@/hooks/useAuthSession";
import { cn } from "@/lib/utils";

type SidebarProps = {
  open: boolean;
  onClose: () => void;
};

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { can, demo } = useAuthSession();
  const visibleGroups = navigationGroupsForAccess(can);
  const activeHref = activeNavigationHref(
    pathname,
    visibleGroups.flatMap((group) => group.items),
  );

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-30 bg-slate-950/45 transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-border bg-surface transition-transform lg:static lg:z-auto lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link href="/dashboard" className="min-w-0" onClick={onClose}>
            <span className="block truncate text-sm font-semibold tracking-wide text-primary uppercase">
              {process.env.NEXT_PUBLIC_APP_NAME ?? "Admin Workspace"}
            </span>
            <span className="block text-xs text-muted-foreground">
              Internal Console
            </span>
          </Link>
          <IconButton
            className="lg:hidden"
            icon={<X aria-hidden className="h-5 w-5" />}
            label="Close sidebar"
            onClick={onClose}
          />
        </div>
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {visibleGroups.map((group) => (
            <div className="space-y-1" key={group.label ?? "primary"}>
              {group.label ? (
                <p className="px-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {group.label}
                </p>
              ) : null}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeHref === item.href;
                return (
                  <Link
                    className={cn(
                      "flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-primary/8 hover:text-primary",
                    )}
                    href={item.href}
                    key={item.href}
                    onClick={onClose}
                  >
                    <Icon aria-hidden className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="border-t border-border p-4">
          <div className="rounded-lg border border-border bg-surface-muted p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-foreground">
                Operational status
              </p>
              <Badge tone="success">Online</Badge>
            </div>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Workspace services are available.
            </p>
            {demo ? (
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Demo fixtures are active in this browser.
              </p>
            ) : null}
          </div>
        </div>
      </aside>
    </>
  );
}
