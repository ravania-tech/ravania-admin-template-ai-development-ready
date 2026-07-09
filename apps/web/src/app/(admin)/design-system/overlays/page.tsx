import type { Metadata } from "next";

import { OverlaysCatalog } from "@/components/templates/design-system/OverlaysCatalog";

export const metadata: Metadata = {
  title: "Overlays",
};

export default function OverlaysPage() {
  return <OverlaysCatalog />;
}
