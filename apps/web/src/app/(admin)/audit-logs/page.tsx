import type { Metadata } from "next";

import { AuditLogsTemplate } from "@/components/templates/AuditLogsTemplate";

export const metadata: Metadata = {
  title: "Audit Logs",
};

export default function AuditLogsPage() {
  return <AuditLogsTemplate />;
}
