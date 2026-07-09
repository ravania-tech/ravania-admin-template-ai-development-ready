import type { Metadata } from "next";

import { UsersTemplate } from "@/components/templates/UsersTemplate";

export const metadata: Metadata = {
  title: "Users",
};

export default function UsersPage() {
  return <UsersTemplate />;
}
