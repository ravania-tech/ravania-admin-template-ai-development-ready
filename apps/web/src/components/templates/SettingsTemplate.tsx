import { Save } from "lucide-react";

import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Label } from "@/components/atoms/Label";
import { Switch } from "@/components/atoms/Switch";
import { FormField } from "@/components/molecules/FormField";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/molecules/Select";
import { PageHeader } from "@/components/molecules/PageHeader";
import { SettingsSection } from "@/components/organisms/SettingsSection";

export function SettingsTemplate() {
  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Button>
            <Save aria-hidden className="h-4 w-4" />
            Save changes
          </Button>
        }
        description="Configure application-level defaults and operational preferences."
        title="Settings"
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <SettingsSection
          description="Basic display and localization settings."
          title="Application"
        >
          <div className="space-y-4">
            <FormField htmlFor="app-name" label="Application name">
              <Input defaultValue="Admin Workspace" id="app-name" />
            </FormField>
            <FormField htmlFor="timezone" label="Timezone">
              <Select defaultValue="utc">
                <SelectTrigger id="timezone">
                  <SelectValue placeholder="Select timezone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="utc">UTC</SelectItem>
                  <SelectItem value="asia-jakarta">Asia/Jakarta</SelectItem>
                  <SelectItem value="america-new-york">America/New York</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </div>
        </SettingsSection>
        <SettingsSection
          description="Common policy switches for internal applications."
          title="Security"
        >
          <div className="space-y-4">
            {[
              "Require strong passwords",
              "Notify admins on failed login spikes",
              "Record audit events for settings changes",
            ].map((item, index) => (
              <Label
                className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-2"
                key={item}
              >
                <span className="text-sm font-medium">{item}</span>
                <Switch defaultChecked={index !== 1} />
              </Label>
            ))}
          </div>
        </SettingsSection>
      </div>
    </div>
  );
}
