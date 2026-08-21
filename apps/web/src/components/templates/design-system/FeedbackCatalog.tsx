"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/atoms/Button";
import { Skeleton } from "@/components/atoms/Skeleton";
import { Input } from "@/components/atoms/Input";
import { Label } from "@/components/atoms/Label";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/molecules/Alert";
import { Banner } from "@/components/molecules/Banner";
import {
  ConfirmDialog,
  ConfirmDialogAction,
  ConfirmDialogCancel,
  ConfirmDialogContent,
  ConfirmDialogDescription,
  ConfirmDialogFooter,
  ConfirmDialogHeader,
  ConfirmDialogTitle,
  ConfirmDialogTrigger,
} from "@/components/molecules/ConfirmDialog";
import { EmptyState } from "@/components/molecules/EmptyState";
import { ErrorState } from "@/components/molecules/ErrorState";
import { LoadingState } from "@/components/molecules/LoadingState";
import { FormErrorFeedback } from "@/components/molecules/FormErrorFeedback";
import { ApiClientError } from "@/services/api-client";
import { useToast } from "@/components/molecules/Toast";
import {
  ComponentExample,
  ShowcasePage,
} from "@/components/templates/design-system/Showcase";

export function FeedbackCatalog() {
  const { toast } = useToast();

  return (
    <ShowcasePage
      description="Feedback, status, confirmation, and recovery patterns."
      title="Feedback"
    >
      <section className="grid gap-4 xl:grid-cols-2">
        <ComponentExample title="Alerts and banners">
          <div className="space-y-3">
            <Alert tone="success">
              <AlertTitle>Saved</AlertTitle>
              <AlertDescription>
                Changes were saved successfully.
              </AlertDescription>
            </Alert>
            <Alert tone="warning">
              <AlertTitle>Review needed</AlertTitle>
              <AlertDescription>
                Some settings require admin approval.
              </AlertDescription>
            </Alert>
            <Banner
              description="Use banners for important cross-page messages."
              title="System message"
            />
          </div>
        </ComponentExample>

        <ComponentExample title="Toast and confirm dialog">
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() =>
                toast({
                  title: "Toast example",
                  description: "This is a non-blocking feedback message.",
                  tone: "success",
                })
              }
            >
              Show toast
            </Button>
            <ConfirmDialog>
              <ConfirmDialogTrigger asChild>
                <Button variant="danger">
                  <Trash2 aria-hidden className="h-4 w-4" />
                  Delete
                </Button>
              </ConfirmDialogTrigger>
              <ConfirmDialogContent>
                <ConfirmDialogHeader>
                  <ConfirmDialogTitle>Delete record?</ConfirmDialogTitle>
                  <ConfirmDialogDescription>
                    This action should be reserved for destructive workflows.
                  </ConfirmDialogDescription>
                </ConfirmDialogHeader>
                <ConfirmDialogFooter>
                  <ConfirmDialogCancel>Cancel</ConfirmDialogCancel>
                  <ConfirmDialogAction>Delete</ConfirmDialogAction>
                </ConfirmDialogFooter>
              </ConfirmDialogContent>
            </ConfirmDialog>
          </div>
        </ComponentExample>

        <ComponentExample title="Loading and skeleton">
          <div className="space-y-3">
            <LoadingState />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-20 w-full" />
          </div>
        </ComponentExample>

        <ComponentExample title="Empty and error states">
          <div className="space-y-3">
            <EmptyState
              description="Use clear recovery actions when records are missing."
              title="No records found"
            />
            <ErrorState
              description="Retry or contact an administrator if the issue continues."
              title="Unable to load records"
            />
          </div>
        </ComponentExample>

        <ComponentExample title="Actionable API errors">
          <div className="space-y-3">
            <div className="grid gap-2">
              <Label htmlFor="catalog-email">Email</Label>
              <Input id="catalog-email" type="email" />
            </div>
            <FormErrorFeedback
              error={
                new ApiClientError(
                  "Review the submitted values.",
                  "validation_error",
                  422,
                  {
                    issues: [
                      {
                        field: "catalog-email",
                        code: "invalid",
                        message: "Enter a valid email address.",
                      },
                    ],
                  },
                )
              }
              fieldId={(field) => field}
            />
            <FormErrorFeedback
              error={
                new ApiClientError(
                  "The service is temporarily unavailable.",
                  "request_failed",
                  503,
                  { retryable: true },
                  "req-catalog-123",
                )
              }
              onRetry={() => toast({ title: "Retry requested", tone: "info" })}
            />
          </div>
        </ComponentExample>
      </section>
    </ShowcasePage>
  );
}
