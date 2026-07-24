import { Mail, ShieldCheck } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/atoms/Avatar";
import { Badge } from "@/components/atoms/Badge";
import { Card } from "@/components/atoms/Card";

type ProfileSummaryProps = {
  name: string;
  email: string;
  role: string;
  initials: string;
};

export function ProfileSummary({
  name,
  email,
  role,
  initials,
}: ProfileSummaryProps) {
  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar className="h-16 w-16">
          <AvatarFallback className="text-lg">{initials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-semibold text-foreground">
            {name}
          </h2>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Mail aria-hidden className="h-4 w-4" />
              {email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck aria-hidden className="h-4 w-4" />
              {role}
            </span>
          </div>
        </div>
        <Badge tone="success">Active</Badge>
      </div>
    </Card>
  );
}
