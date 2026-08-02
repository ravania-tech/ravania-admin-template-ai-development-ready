"use client";

import { Activity, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { PageHeader } from "@/components/molecules/PageHeader";
import { ResourceState } from "@/components/molecules/ResourceState";
import { MetricCard } from "@/components/organisms/MetricCard";
import { useApiResource } from "@/hooks/useApiResource";
import { useAuthSession } from "@/hooks/useAuthSession";
import { getSystemOverviewSummary } from "@/services/resources-service";
import type { AuditLog } from "@/types/api";

export function SystemOverviewTemplate() {
  const { data, error, loading } = useApiResource(getSystemOverviewSummary, []);
  const { can, demo } = useAuthSession();

  return (
    <div className="space-y-6">
      <PageHeader
        description="Monitor access, account activity, and API readiness without mixing platform health into the product dashboard."
        eyebrow={demo ? "Demo workspace" : "Workspace"}
        title="System Overview"
      />
      <ResourceState error={error} loading={loading} />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          change="Current"
          changeTone="neutral"
          icon={Users}
          label="Active users"
          value={String(data?.active_users ?? 0)}
        />
        <MetricCard
          change="Assignable"
          changeTone="neutral"
          icon={ShieldCheck}
          label="Roles"
          value={String(data?.assignable_roles ?? 0)}
        />
        <MetricCard
          change="Last 24 hours"
          changeTone="neutral"
          icon={Activity}
          label="Audit events"
          value={String(data?.audit_events_24h ?? 0)}
        />
        <MetricCard
          change="Live check"
          changeTone={data?.readiness === "ready" ? "success" : "warning"}
          icon={ShieldCheck}
          label="API readiness"
          value={data?.readiness === "ready" ? "Ready" : "Unavailable"}
        />
      </section>
      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Card>
          <CardHeader>
            <CardTitle>Recent security activity</CardTitle>
            <CardDescription>
              The latest recorded access events.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {data?.recent_audit_events.length ? (
              data.recent_audit_events.map((event) => (
                <ActivityRow event={event} key={event.id} />
              ))
            ) : (
              <p className="py-4 text-sm text-muted-foreground">
                No activity has been recorded.
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Shown according to your access.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {can("users.create") ? (
              <Button asChild variant="secondary">
                <Link href="/users">Provision user</Link>
              </Button>
            ) : null}
            {can("roles.read") ? (
              <Button asChild variant="secondary">
                <Link href="/roles">Review roles</Link>
              </Button>
            ) : null}
            {can("audit_logs.read") ? (
              <Button asChild variant="secondary">
                <Link href="/audit-logs">View audit log</Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function ActivityRow({ event }: { event: AuditLog }) {
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {event.action}
        </p>
        <p className="text-xs text-muted-foreground">
          {event.actor_name || event.actor_email || "System"} ·{" "}
          {event.object_label || event.resource_type}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Badge tone="neutral">{event.resource_type}</Badge>
        <time className="text-xs text-muted-foreground">
          {formatDate(event.created_at)}
        </time>
      </div>
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
