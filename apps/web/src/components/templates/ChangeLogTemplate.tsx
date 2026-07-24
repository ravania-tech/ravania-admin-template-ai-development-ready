import { Badge } from "@/components/atoms/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/atoms/Card";
import { PageHeader } from "@/components/molecules/PageHeader";
import { changeLog } from "@/config/change-log";

export function ChangeLogTemplate() {
  return (
    <div className="space-y-6">
      <PageHeader
        description="A concise record of reusable template capabilities and migrations."
        eyebrow="Template"
        title="Change log"
      />
      <div className="space-y-4">
        {changeLog.map((release) => (
          <Card key={release.version}>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="info">v{release.version}</Badge>
                <CardTitle>{release.title}</CardTitle>
              </div>
              <CardDescription>{release.date}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
                {release.changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
