import type { ReactNode } from "react";

import { Button } from "@/components/atoms/Button";

type ErrorPageTemplateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function ErrorPageTemplate({
  title,
  description,
  action,
}: ErrorPageTemplateProps) {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-4">
      <section className="max-w-md text-center">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">
          Error
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-foreground">{title}</h1>
        {description ? (
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
        <div className="mt-6">
          {action ?? (
            <Button asChild>
              <a href="/dashboard">Back to dashboard</a>
            </Button>
          )}
        </div>
      </section>
    </main>
  );
}
