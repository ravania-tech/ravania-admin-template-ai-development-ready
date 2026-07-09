import type { Metadata } from "next";

import { PageSectionsCatalog } from "@/components/templates/design-system/PageSectionsCatalog";

export const metadata: Metadata = {
  title: "Page Sections",
};

export default function PageSectionsPage() {
  return <PageSectionsCatalog />;
}
