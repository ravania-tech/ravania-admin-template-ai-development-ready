import type { Metadata } from "next";

import { TablesCatalog } from "@/components/templates/design-system/TablesCatalog";

export const metadata: Metadata = {
  title: "Tables",
};

export default function TablesPage() {
  return <TablesCatalog />;
}
