"use client";

import { Bell } from "lucide-react";

import { IconButton } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/molecules/DropdownMenu";

const notifications = [
  "New user invitation is pending",
  "Role permissions were updated",
  "Daily backup check completed",
];

export function NotificationMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton
          icon={<Bell aria-hidden className="h-4 w-4" />}
          label="Open notifications"
          variant="ghost"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          Notifications
          <Badge tone="info">{notifications.length}</Badge>
        </DropdownMenuLabel>
        <div className="divide-y divide-border">
          {notifications.map((notification) => (
            <div className="px-2.5 py-3 text-sm" key={notification}>
              <p className="text-foreground">{notification}</p>
              <p className="mt-1 text-xs text-muted-foreground">Just now</p>
            </div>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
