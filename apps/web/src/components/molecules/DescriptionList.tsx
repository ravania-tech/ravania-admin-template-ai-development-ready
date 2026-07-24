import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export type DescriptionListItem = {
  term: string;
  description: ReactNode;
};

type DescriptionListProps = HTMLAttributes<HTMLDListElement> & {
  items: DescriptionListItem[];
};

export function DescriptionList({
  className,
  items,
  ...props
}: DescriptionListProps) {
  return (
    <dl className={cn("divide-y divide-border", className)} {...props}>
      {items.map((item) => (
        <div
          className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4"
          key={item.term}
        >
          <dt className="text-sm font-medium text-muted-foreground">
            {item.term}
          </dt>
          <dd className="text-sm text-foreground sm:col-span-2">
            {item.description}
          </dd>
        </div>
      ))}
    </dl>
  );
}
