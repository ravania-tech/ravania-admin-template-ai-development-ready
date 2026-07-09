import type { Metadata } from "next";

import { DataDisplayCatalog } from "@/components/templates/design-system/DataDisplayCatalog";

export const metadata: Metadata = {
  title: "Data Display",
};

export default function DataDisplayPage() {
  return <DataDisplayCatalog />;
}
