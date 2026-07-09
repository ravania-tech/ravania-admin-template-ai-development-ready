"use client";

import { Menu } from "lucide-react";

import { IconButton } from "@/components/atoms/Button";
import { CommandPalette } from "@/components/organisms/CommandPalette";
import { NotificationMenu } from "@/components/organisms/NotificationMenu";
import { ThemeToggle } from "@/components/organisms/ThemeToggle";
import { UserMenu } from "@/components/organisms/UserMenu";

type TopbarProps = {
  onMenuClick: () => void;
};

export function Topbar({ onMenuClick }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-surface px-4 lg:px-6">
      <IconButton
        className="lg:hidden"
        icon={<Menu aria-hidden className="h-5 w-5" />}
        label="Open sidebar"
        onClick={onMenuClick}
      />
      <CommandPalette />
      <div className="ml-auto flex items-center gap-1">
        <NotificationMenu />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
