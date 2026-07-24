import type { ReactNode } from "react";

import { Button } from "@/components/atoms/Button";
import { cn } from "@/lib/utils";

type BannerProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

export function Banner({ title, description, action, className }: BannerProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-primary/20 bg-primary/10 p-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description ? (
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ?? <Button size="sm">Review</Button>}
    </div>
  );
}
