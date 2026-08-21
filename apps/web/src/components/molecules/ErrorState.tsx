import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { CopyButton } from "@/components/molecules/CopyButton";

type ErrorStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  referenceId?: string;
};

export function ErrorState({
  title,
  description,
  action,
  className,
  referenceId,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg border border-danger/25 bg-danger/10 px-6 py-5 text-danger",
        className,
      )}
    >
      <div className="flex gap-3">
        <AlertTriangle aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {description ? (
            <p className="mt-1 text-sm leading-6">{description}</p>
          ) : null}
          {referenceId ? (
            <div className="mt-3 flex items-center gap-2 text-xs">
              <span>Reference: {referenceId}</span>
              <CopyButton value={referenceId} />
            </div>
          ) : null}
          {action ? <div className="mt-4">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}
