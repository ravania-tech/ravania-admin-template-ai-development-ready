"use client";

import { useState, type ReactNode } from "react";

import { Sidebar } from "@/components/organisms/Sidebar";
import { Topbar } from "@/components/organisms/Topbar";
import { SessionRefresher } from "@/components/providers/SessionRefresher";
import { Banner } from "@/components/molecules/Banner";
import { useDisplayConfig } from "@/components/providers/DisplayConfigProvider";

type AdminShellProps = {
  children: ReactNode;
};

export function AdminShell({ children }: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { deploymentMode } = useDisplayConfig();
  const showBanner = ["demo", "preview", "staging"].includes(deploymentMode);

  return (
    <div className="flex min-h-screen bg-background">
      <SessionRefresher />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        {showBanner ? (
          <Banner
            action={<span aria-hidden />}
            className="rounded-none border-x-0 border-t-0 border-warning/30 bg-warning/10"
            description="Use non-production data and verify the target before making changes."
            title={`${deploymentMode[0].toUpperCase() + deploymentMode.slice(1)} environment`}
          />
        ) : null}
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 px-4 py-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1480px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
