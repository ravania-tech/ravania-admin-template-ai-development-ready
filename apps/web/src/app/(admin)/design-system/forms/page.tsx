import type { Metadata } from "next";

import { FormsCatalog } from "@/components/templates/design-system/FormsCatalog";

export const metadata: Metadata = {
  title: "Forms",
};

export default function FormsPage() {
  return <FormsCatalog />;
}
