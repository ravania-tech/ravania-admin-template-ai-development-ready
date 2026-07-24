"use client";

import type { ReactNode } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Card } from "@/components/atoms/Card";
import { PageHeader } from "@/components/molecules/PageHeader";
import { cn } from "@/lib/utils";

type WizardStep = {
  label: string;
  description?: string;
};

type WizardPageTemplateProps = {
  title: string;
  description?: string;
  steps: WizardStep[];
  currentStep: number;
  children: ReactNode;
};

export function WizardPageTemplate({
  title,
  description,
  steps,
  currentStep,
  children,
}: WizardPageTemplateProps) {
  return (
    <div className="space-y-6">
      <PageHeader description={description} title={title} />
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="p-4">
          <ol className="space-y-3">
            {steps.map((step, index) => {
              const active = index === currentStep;
              const complete = index < currentStep;
              return (
                <li
                  className={cn(
                    "rounded-lg border border-border p-3",
                    active && "border-primary bg-primary/5",
                  )}
                  key={step.label}
                >
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        complete ? "success" : active ? "primary" : "neutral"
                      }
                    >
                      {index + 1}
                    </Badge>
                    <span className="text-sm font-medium text-foreground">
                      {step.label}
                    </span>
                  </div>
                  {step.description ? (
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      {step.description}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </Card>
        <Card className="p-5">{children}</Card>
      </div>
    </div>
  );
}
