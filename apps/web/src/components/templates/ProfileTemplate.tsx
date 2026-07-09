import { KeyRound, Save } from "lucide-react";

import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { FormField } from "@/components/molecules/FormField";
import { PageHeader } from "@/components/molecules/PageHeader";
import { ProfileSummary } from "@/components/organisms/ProfileSummary";
import { SettingsSection } from "@/components/organisms/SettingsSection";

export function ProfileTemplate() {
  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Button variant="secondary">
            <KeyRound aria-hidden className="h-4 w-4" />
            Security
          </Button>
        }
        description="Manage your account details and security preferences."
        title="Profile"
      />
      <ProfileSummary
        email="admin@example.com"
        initials="AU"
        name="Admin User"
        role="Super Admin"
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <SettingsSection
          description="These fields demonstrate a standard profile edit surface."
          title="Account details"
        >
          <div className="space-y-4">
            <FormField htmlFor="profile-name" label="Name">
              <Input defaultValue="Admin User" id="profile-name" />
            </FormField>
            <FormField htmlFor="profile-email" label="Email">
              <Input defaultValue="admin@example.com" id="profile-email" />
            </FormField>
            <Button>
              <Save aria-hidden className="h-4 w-4" />
              Save profile
            </Button>
          </div>
        </SettingsSection>
        <SettingsSection
          description="Session controls can be connected to backend session endpoints."
          title="Active sessions"
        >
          <div className="rounded-lg border border-border px-3 py-3">
            <p className="text-sm font-medium text-foreground">Current browser</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Signed in from this device.
            </p>
          </div>
        </SettingsSection>
      </div>
    </div>
  );
}
