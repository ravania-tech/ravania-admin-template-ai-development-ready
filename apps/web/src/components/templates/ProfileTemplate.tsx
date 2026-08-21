"use client";

import { KeyRound, LogOut } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/molecules/Dialog";
import { FormErrorFeedback } from "@/components/molecules/FormErrorFeedback";
import { FormField } from "@/components/molecules/FormField";
import { PageHeader } from "@/components/molecules/PageHeader";
import { PasswordInput } from "@/components/molecules/PasswordInput";
import { ResourceState } from "@/components/molecules/ResourceState";
import { DisplayDateTime } from "@/components/molecules/DisplayDateTime";
import { useToast } from "@/components/molecules/Toast";
import { ProfileSummary } from "@/components/organisms/ProfileSummary";
import { SettingsSection } from "@/components/organisms/SettingsSection";
import { useAuthSession } from "@/hooks/useAuthSession";
import {
  changePassword,
  listSessions,
  revokeSession,
} from "@/services/resources-service";
import { ApiClientError } from "@/services/api-client";
import type { Session } from "@/types/api";

export function ProfileTemplate() {
  const { user, demo } = useAuthSession();
  const { toast } = useToast();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const initials = (user?.name ?? "Admin User")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const load = useCallback(async () => {
    setSessions(await listSessions());
  }, []);

  useEffect(() => {
    let active = true;
    listSessions()
      .then((items) => {
        if (active) setSessions(items);
      })
      .catch((value) => {
        if (active) {
          setLoadError(value);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    const data = new FormData(event.currentTarget);
    const next = String(data.get("new_password"));
    if (next !== String(data.get("confirm_password"))) {
      setFormError(
        new ApiClientError(
          "Password confirmation does not match.",
          "validation_error",
          422,
          {
            issues: [
              {
                field: "confirm_password",
                code: "mismatch",
                message: "Password confirmation does not match.",
              },
            ],
          },
        ),
      );
      setSaving(false);
      return;
    }
    try {
      await changePassword(String(data.get("current_password")), next);
      setPasswordOpen(false);
      toast({
        title: demo ? "Demo password flow completed" : "Password changed",
        tone: "success",
      });
    } catch (value) {
      setFormError(value);
    } finally {
      setSaving(false);
    }
  }

  async function handleRevoke(id: string) {
    try {
      await revokeSession(id);
      await load();
      toast({ title: "Session revoked", tone: "success" });
    } catch (value) {
      setLoadError(value);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        action={
          <Button
            onClick={() => {
              setFormError(null);
              setPasswordOpen(true);
            }}
            variant="secondary"
          >
            <KeyRound aria-hidden className="h-4 w-4" />
            Change password
          </Button>
        }
        description="Review your identity and manage active sessions."
        title="Profile"
      />
      <ResourceState error={loadError} loading={loading} />
      <ProfileSummary
        email={user?.email ?? "admin@example.com"}
        initials={initials || "AU"}
        name={user?.name ?? "Admin User"}
        role={user?.roles?.[0]?.replaceAll("_", " ") ?? "User"}
      />
      <SettingsSection
        description="Revoke sessions you no longer recognize."
        title="Active sessions"
      >
        <div className="space-y-3">
          {sessions.map((session) => (
            <div
              className="flex flex-col gap-3 rounded-lg border border-border px-3 py-3 sm:flex-row sm:items-center"
              key={session.id}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-medium">
                    {session.user_agent || "Unknown browser"}
                  </p>
                  <Badge tone="success">Active</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {session.ip_address || "Unknown IP"} · expires{" "}
                  <DisplayDateTime value={session.expires_at} />
                </p>
              </div>
              <Button
                onClick={() => void handleRevoke(session.id)}
                size="sm"
                variant="danger"
              >
                <LogOut aria-hidden className="h-4 w-4" />
                Revoke
              </Button>
            </div>
          ))}
        </div>
      </SettingsSection>
      <Dialog
        onOpenChange={(open) => {
          setPasswordOpen(open);
          setFormError(null);
        }}
        open={passwordOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <DialogDescription>
              Use at least 12 characters. Other sessions will be revoked.
            </DialogDescription>
          </DialogHeader>
          <form className="grid gap-4" onSubmit={submitPassword}>
            <FormErrorFeedback
              error={formError}
              fieldId={(field) =>
                ({
                  confirm_password: "confirm-password",
                  current_password: "current-password",
                  new_password: "new-password",
                })[field] ?? field
              }
            />
            <FormField htmlFor="current-password" label="Current password">
              <PasswordInput
                id="current-password"
                name="current_password"
                required
              />
            </FormField>
            <FormField htmlFor="new-password" label="New password">
              <PasswordInput
                id="new-password"
                minLength={12}
                name="new_password"
                required
              />
            </FormField>
            <FormField htmlFor="confirm-password" label="Confirm password">
              <Input
                id="confirm-password"
                minLength={12}
                name="confirm_password"
                required
                type="password"
              />
            </FormField>
            <DialogFooter>
              <Button loading={saving} type="submit">
                Update password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
