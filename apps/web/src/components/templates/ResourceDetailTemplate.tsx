import type { ReactNode } from "react";

import { Card } from "@/components/atoms/Card";
import { PageHeader } from "@/components/molecules/PageHeader";

type ResourceDetailTemplateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
};

export function ResourceDetailTemplate({
  title,
  description,
  action,
  children,
}: ResourceDetailTemplateProps) {
  return (
    <div className="space-y-6">
      <PageHeader action={action} description={description} title={title} />
      <Card className="p-5">{children}</Card>
    </div>
  );
}
