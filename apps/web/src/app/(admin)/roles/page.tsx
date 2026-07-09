import type { Metadata } from "next";

import { RolesTemplate } from "@/components/templates/RolesTemplate";

export const metadata: Metadata = {
  title: "Roles",
};

export default function RolesPage() {
  return <RolesTemplate />;
}
