"use client";

import { RotateCcw, Trash2 } from "lucide-react";

import { Button } from "@/components/atoms/Button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/molecules/Alert";
import {
  ConfirmDialog,
  ConfirmDialogAction,
  ConfirmDialogCancel,
  ConfirmDialogContent,
  ConfirmDialogDescription,
  ConfirmDialogFooter,
  ConfirmDialogHeader,
  ConfirmDialogTitle,
} from "@/components/molecules/ConfirmDialog";
import { DisplayDateTime } from "@/components/molecules/DisplayDateTime";

export function DraftRecoveryBanner({
  savedAt,
  stale,
  onRestore,
  onDiscard,
}: {
  savedAt: number;
  stale: boolean;
  onRestore: () => void;
  onDiscard: () => void;
}) {
  return (
    <Alert tone={stale ? "warning" : "info"}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <AlertTitle>
            {stale ? "Saved draft uses an older version" : "Unsaved work found"}
          </AlertTitle>
          <AlertDescription>
            {stale ? (
              "The server record changed after this local draft was saved, so it cannot be restored safely."
            ) : (
              <>
                Saved locally <DisplayDateTime value={new Date(savedAt)} />.
              </>
            )}
          </AlertDescription>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {!stale ? (
            <Button onClick={onRestore} size="sm" variant="secondary">
              <RotateCcw aria-hidden className="h-4 w-4" />
              Restore draft
            </Button>
          ) : null}
          <Button onClick={onDiscard} size="sm" variant="ghost">
            <Trash2 aria-hidden className="h-4 w-4" />
            Discard
          </Button>
        </div>
      </div>
    </Alert>
  );
}

export function UnsavedChangesDialog({
  open,
  onStay,
  onLeave,
}: {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
}) {
  return (
    <ConfirmDialog onOpenChange={(next) => !next && onStay()} open={open}>
      <ConfirmDialogContent>
        <ConfirmDialogHeader>
          <ConfirmDialogTitle>Leave without saving?</ConfirmDialogTitle>
          <ConfirmDialogDescription>
            Your latest values are stored locally for seven days, but they have
            not been saved to the server.
          </ConfirmDialogDescription>
        </ConfirmDialogHeader>
        <ConfirmDialogFooter>
          <ConfirmDialogCancel onClick={onStay}>
            Keep editing
          </ConfirmDialogCancel>
          <ConfirmDialogAction onClick={onLeave}>
            Leave page
          </ConfirmDialogAction>
        </ConfirmDialogFooter>
      </ConfirmDialogContent>
    </ConfirmDialog>
  );
}
