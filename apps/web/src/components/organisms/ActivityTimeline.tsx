import { StatusDot } from "@/components/atoms/StatusDot";
import { cn } from "@/lib/utils";

export type ActivityItem = {
  title: string;
  description?: string;
  time: string;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
};

type ActivityTimelineProps = {
  items: readonly ActivityItem[];
  className?: string;
};

export function ActivityTimeline({ items, className }: ActivityTimelineProps) {
  return (
    <div className={cn("space-y-4", className)}>
      {items.map((item, index) => (
        <div className="relative flex gap-3" key={`${item.title}-${index}`}>
          <div className="flex flex-col items-center">
            <StatusDot className="mt-1" tone={item.tone ?? "neutral"} />
            {index < items.length - 1 ? (
              <span className="mt-2 h-full w-px bg-border" />
            ) : null}
          </div>
          <div className="min-w-0 pb-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="text-sm font-medium text-foreground">
                {item.title}
              </p>
              <span className="text-xs text-muted-foreground">{item.time}</span>
            </div>
            {item.description ? (
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
