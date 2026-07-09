import type { Metadata } from "next";

import { ApplicationPatternsCatalog } from "@/components/templates/design-system/ApplicationPatternsCatalog";

export const metadata: Metadata = {
  title: "Application Patterns",
};

export default function ApplicationPatternsPage() {
  return <ApplicationPatternsCatalog />;
}
