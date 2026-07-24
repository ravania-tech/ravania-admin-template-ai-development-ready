import type { ReactNode } from "react";

type SplitPanelTemplateProps = {
  sidebar: ReactNode;
  children: ReactNode;
};

export function SplitPanelTemplate({
  sidebar,
  children,
}: SplitPanelTemplateProps) {
  return (
    <div className="grid min-h-[calc(100vh-8rem)] gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="rounded-lg border border-border bg-surface p-4 shadow-sm">
        {sidebar}
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
