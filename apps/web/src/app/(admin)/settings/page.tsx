import type { Metadata } from "next";

import { SettingsTemplate } from "@/components/templates/SettingsTemplate";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return <SettingsTemplate />;
}
