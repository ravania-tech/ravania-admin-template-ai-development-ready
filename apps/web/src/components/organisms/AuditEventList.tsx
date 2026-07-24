import { Badge } from "@/components/atoms/Badge";
import { Card } from "@/components/atoms/Card";

export type AuditEvent = {
  actor: string;
  action: string;
  resource: string;
  time: string;
  status: "success" | "warning" | "danger" | "info";
};

type AuditEventListProps = {
  events: AuditEvent[];
};

export function AuditEventList({ events }: AuditEventListProps) {
  return (
    <Card className="divide-y divide-border overflow-hidden">
      {events.map((event) => (
        <div
          className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          key={`${event.actor}-${event.action}-${event.time}`}
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {event.actor} {event.action}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {event.resource}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">{event.time}</span>
            <Badge tone={event.status}>{event.status}</Badge>
          </div>
        </div>
      ))}
    </Card>
  );
}
