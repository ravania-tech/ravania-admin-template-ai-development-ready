import type { ReactNode } from "react";

import { Card } from "@/components/atoms/Card";
import { PageHeader } from "@/components/molecules/PageHeader";

type ResourceFormTemplateProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function ResourceFormTemplate({
  title,
  description,
  children,
}: ResourceFormTemplateProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader description={description} title={title} />
      <Card className="p-5">{children}</Card>
    </div>
  );
}
