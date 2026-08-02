import type { Metadata } from "next";
import { Suspense } from "react";

import { dashboardDemoEnabled } from "@/features/dashboard/dashboard-demo-policy";
import { PerformanceDashboardWorkspace } from "@/features/dashboard/PerformanceDashboardWorkspace";

export const metadata: Metadata = { title: "Operations Dashboard" };

export default function OperationsDashboardPage() {
  return (
    <Suspense>
      <PerformanceDashboardWorkspace
        enabled={dashboardDemoEnabled()}
        view="operations"
      />
    </Suspense>
  );
}
