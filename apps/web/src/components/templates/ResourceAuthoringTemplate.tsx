"use client";

import { CheckCircle2, Circle, CircleAlert } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Card } from "@/components/atoms/Card";
import { Breadcrumbs } from "@/components/molecules/Breadcrumbs";
import { PageHeader } from "@/components/molecules/PageHeader";
import { FormErrorFeedback } from "@/components/molecules/FormErrorFeedback";
import { cn } from "@/lib/utils";

export type AuthoringSectionState = "default" | "complete" | "error";

export type AuthoringSectionLink = {
  id: string;
  label: string;
  state?: AuthoringSectionState;
};

type ResourceAuthoringTemplateProps = {
  title: string;
  description: string;
  eyebrow?: string;
  breadcrumbs: Array<{ label: string; href?: string }>;
  sections: AuthoringSectionLink[];
  modeLabel: string;
  statusLabel?: string;
  recovery?: ReactNode;
  children: ReactNode;
  actions: ReactNode;
  embedded?: boolean;
  error?: unknown;
  fieldId?: (field: string) => string;
  onRetry?: () => void;
};

export function ResourceAuthoringTemplate({
  title,
  description,
  eyebrow,
  breadcrumbs,
  sections,
  modeLabel,
  statusLabel,
  recovery,
  children,
  actions,
  embedded = false,
  error,
  fieldId,
  onRetry,
}: ResourceAuthoringTemplateProps) {
  const [activeSection, setActiveSection] = useState(sections[0]?.id ?? "");
  const sectionKey = sections.map((section) => section.id).join("|");

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => Boolean(element));
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (left, right) =>
              left.boundingClientRect.top - right.boundingClientRect.top,
          );
        if (visible[0]?.target.id) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: [0, 0.1, 0.5] },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
    // sectionKey represents the stable identity of the observed sections.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionKey]);

  return (
    <div
      className={cn("mx-auto max-w-[1600px] space-y-5", !embedded && "pb-24")}
    >
      <Breadcrumbs items={breadcrumbs} />
      <PageHeader
        description={description}
        eyebrow={eyebrow}
        meta={
          <>
            <Badge tone="primary">{modeLabel}</Badge>
            {statusLabel ? <Badge>{statusLabel}</Badge> : null}
          </>
        }
        title={title}
      />
      {recovery}
      <FormErrorFeedback error={error} fieldId={fieldId} onRetry={onRetry} />
      <div className="grid items-start gap-5 2xl:grid-cols-[13rem_minmax(0,1fr)]">
        <Card className="hidden p-3 2xl:sticky 2xl:top-20 2xl:block">
          <p className="px-2 pb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Sections
          </p>
          <SectionNavigation
            activeSection={activeSection}
            sections={sections}
          />
        </Card>

        <div className="min-w-0">
          <nav
            aria-label="Form sections"
            className="mb-4 flex gap-2 overflow-x-auto pb-1 2xl:hidden"
          >
            {sections.map((section) => (
              <a
                className={cn(
                  "shrink-0 rounded-md border border-border bg-surface px-3 py-2 text-sm",
                  section.id === activeSection &&
                    "border-primary bg-primary/5 text-primary",
                  section.state === "error" && "border-danger/40 text-danger",
                )}
                href={`#${section.id}`}
                key={section.id}
              >
                {section.label}
              </a>
            ))}
          </nav>
          <div className="space-y-5">{children}</div>
        </div>
      </div>

      {embedded ? (
        <Card className="flex flex-wrap items-center justify-end gap-2 p-3">
          {actions}
        </Card>
      ) : (
        <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-border bg-surface/95 px-4 py-3 shadow-[0_-8px_24px_-16px_rgb(15_23_42_/_0.55)] backdrop-blur lg:left-72">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-end gap-2">
            {actions}
          </div>
        </div>
      )}
    </div>
  );
}

function SectionNavigation({
  activeSection,
  sections,
}: {
  activeSection: string;
  sections: AuthoringSectionLink[];
}) {
  return (
    <nav aria-label="Form sections">
      <ul className="space-y-1">
        {sections.map((section) => {
          const active = section.id === activeSection;
          const Icon =
            section.state === "error"
              ? CircleAlert
              : section.state === "complete"
                ? CheckCircle2
                : Circle;
          return (
            <li key={section.id}>
              <a
                aria-current={active ? "location" : undefined}
                className={cn(
                  "flex min-h-10 items-center gap-2 rounded-md px-2.5 py-2 text-sm transition-colors",
                  active
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                  section.state === "error" && "text-danger",
                )}
                href={`#${section.id}`}
              >
                <Icon aria-hidden className="h-4 w-4 shrink-0" />
                <span>{section.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AuthoringSection({
  id,
  title,
  description,
  children,
  className,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("scroll-mt-24", className)} id={id}>
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold">{title}</h2>
        {description ? (
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div className="p-5">{children}</div>
    </Card>
  );
}
