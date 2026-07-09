import type { Metadata } from "next";

import { TemplatesCatalog } from "@/components/templates/design-system/TemplatesCatalog";

export const metadata: Metadata = {
  title: "Templates",
};

export default function TemplatesPage() {
  return <TemplatesCatalog />;
}
