import type { Metadata } from "next";

import { BaseUiCatalog } from "@/components/templates/design-system/BaseUiCatalog";

export const metadata: Metadata = {
  title: "Base UI",
};

export default function BaseUiPage() {
  return <BaseUiCatalog />;
}
