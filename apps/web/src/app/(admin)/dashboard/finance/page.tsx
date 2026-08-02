import type { Metadata } from "next";
import { Suspense } from "react";

import { dashboardDemoEnabled } from "@/features/dashboard/dashboard-demo-policy";
import { PerformanceDashboardWorkspace } from "@/features/dashboard/PerformanceDashboardWorkspace";

export const metadata: Metadata = { title: "Finance Dashboard" };

export default function FinanceDashboardPage() {
  return (
    <Suspense>
      <PerformanceDashboardWorkspace
        enabled={dashboardDemoEnabled()}
        view="finance"
      />
    </Suspense>
  );
}
