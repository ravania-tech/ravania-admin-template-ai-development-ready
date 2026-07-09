import type { Metadata } from "next";

import { FeedbackCatalog } from "@/components/templates/design-system/FeedbackCatalog";

export const metadata: Metadata = {
  title: "Feedback",
};

export default function FeedbackPage() {
  return <FeedbackCatalog />;
}
