import type { Metadata } from "next";

import { PermissionsTemplate } from "@/components/templates/PermissionsTemplate";

export const metadata: Metadata = {
  title: "Permissions",
};

export default function PermissionsPage() {
  return <PermissionsTemplate />;
}
