import type { Metadata } from "next";

import { ChartsCatalog } from "@/components/templates/design-system/ChartsCatalog";

export const metadata: Metadata = {
  title: "Charts",
};

export default function ChartsPage() {
  return <ChartsCatalog />;
}
