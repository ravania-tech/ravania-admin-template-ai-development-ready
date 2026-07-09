import type { Metadata } from "next";

import { UsageRulesCatalog } from "@/components/templates/design-system/UsageRulesCatalog";

export const metadata: Metadata = {
  title: "Usage Rules",
};

export default function UsageRulesPage() {
  return <UsageRulesCatalog />;
}
