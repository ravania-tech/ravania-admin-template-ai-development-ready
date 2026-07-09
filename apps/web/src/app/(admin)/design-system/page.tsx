import type { Metadata } from "next";

import { DesignSystemTemplate } from "@/components/templates/DesignSystemTemplate";

export const metadata: Metadata = {
  title: "Design System",
};

export default function DesignSystemPage() {
  return <DesignSystemTemplate />;
}
