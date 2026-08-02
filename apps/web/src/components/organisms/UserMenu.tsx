"use client";

import { LogOut, RefreshCcw, Settings, UserCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/atoms/Avatar";
import { Badge } from "@/components/atoms/Badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/molecules/DropdownMenu";
import { useToast } from "@/components/molecules/Toast";
import { useAuthSession } from "@/hooks/useAuthSession";
import { clearAuthoringDraftsForUser } from "@/lib/authoring-draft";
import { resetDemoFixtures } from "@/lib/demo-store";
import { logout } from "@/services/auth-service";

export function UserMenu() {
  const router = useRouter();
  const { user, demo, clearSession } = useAuthSession();
  const { toast } = useToast();
  const [signingOut, setSigningOut] = useState(false);
  const initials = (user?.name ?? "Admin User")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  async function handleLogout() {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      if (user?.id) clearAuthoringDraftsForUser(window.localStorage, user.id);
      clearSession();
      router.replace("/login");
      router.refresh();
      setSigningOut(false);
    }
  }

  function handleDemoReset() {
    resetDemoFixtures();
    toast({
      title: "Demo data reset",
      description: "Browser fixtures were restored to their default state.",
      tone: "success",
    });
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-md outline-none focus-visible:outline-2 focus-visible:outline-ring">
        <Avatar>
          <AvatarFallback>{initials || "AU"}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          <span className="flex items-center gap-2 text-foreground">
            {user?.name ?? "Admin User"}
            {demo ? <Badge tone="warning">Demo</Badge> : null}
          </span>
          <span className="block font-normal">
            {user?.email ?? "admin@example.com"}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-1 h-px bg-border" />
        <DropdownMenuItem asChild>
          <Link href="/profile">
            <UserCircle aria-hidden className="h-4 w-4" />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings aria-hidden className="h-4 w-4" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="my-1 h-px bg-border" />
        {demo ? (
          <DropdownMenuItem onSelect={handleDemoReset}>
            <RefreshCcw aria-hidden className="h-4 w-4" />
            Reset demo data
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem disabled={signingOut} onSelect={handleLogout}>
          <LogOut aria-hidden className="h-4 w-4" />
          {signingOut ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
