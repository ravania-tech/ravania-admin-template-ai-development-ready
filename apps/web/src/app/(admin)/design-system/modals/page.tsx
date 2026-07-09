import type { Metadata } from "next";

import { ModalsCatalog } from "@/components/templates/design-system/ModalsCatalog";

export const metadata: Metadata = {
  title: "Modals",
};

export default function ModalsPage() {
  return <ModalsCatalog />;
}
