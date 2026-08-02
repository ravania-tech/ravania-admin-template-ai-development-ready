import type { Metadata } from "next";

import { SystemOverviewTemplate } from "@/components/templates/SystemOverviewTemplate";

export const metadata: Metadata = { title: "System Overview" };

export default function SystemOverviewPage() {
  return <SystemOverviewTemplate />;
}
