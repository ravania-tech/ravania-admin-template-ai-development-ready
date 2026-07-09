import type { Metadata } from "next";

import { ProfileTemplate } from "@/components/templates/ProfileTemplate";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfilePage() {
  return <ProfileTemplate />;
}
