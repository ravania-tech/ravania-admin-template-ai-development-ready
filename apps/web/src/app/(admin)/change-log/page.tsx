import type { Metadata } from "next";

import { ChangeLogTemplate } from "@/components/templates/ChangeLogTemplate";

export const metadata: Metadata = {
  title: "Change log",
};

export default function ChangeLogPage() {
  return <ChangeLogTemplate />;
}
