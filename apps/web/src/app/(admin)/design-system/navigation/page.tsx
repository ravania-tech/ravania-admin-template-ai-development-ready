import type { Metadata } from "next";

import { NavigationCatalog } from "@/components/templates/design-system/NavigationCatalog";

export const metadata: Metadata = {
  title: "Navigation",
};

export default function NavigationPage() {
  return <NavigationCatalog />;
}
