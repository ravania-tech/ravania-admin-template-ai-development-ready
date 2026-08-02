import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardDrilldown } from "@/features/dashboard/DashboardDrilldown";

export const metadata: Metadata = { title: "Dashboard Drill-down" };

export default async function DashboardDrilldownPage({
  params,
}: {
  params: Promise<{ metric: string }>;
}) {
  const { metric } = await params;
  return (
    <Suspense>
      <DashboardDrilldown metric={metric} />
    </Suspense>
  );
}
