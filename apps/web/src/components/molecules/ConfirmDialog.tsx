"use client";

import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import type { ComponentPropsWithoutRef, HTMLAttributes } from "react";

import { Button } from "@/components/atoms/Button";
import { cn } from "@/lib/utils";

export const ConfirmDialog = AlertDialogPrimitive.Root;
export const ConfirmDialogTrigger = AlertDialogPrimitive.Trigger;

type ConfirmDialogSize = "sm" | "md" | "lg";

type ConfirmDialogContentProps = ComponentPropsWithoutRef<
  typeof AlertDialogPrimitive.Content
> & {
  scrollable?: boolean;
  size?: ConfirmDialogSize;
};

const confirmDialogSizeClasses: Record<ConfirmDialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
};

export function ConfirmDialogContent({
  className,
  scrollable = false,
  size = "md",
  ...props
}: ConfirmDialogContentProps) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-950/45" />
      <AlertDialogPrimitive.Content
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border border-border bg-surface p-6 text-foreground shadow-soft",
          confirmDialogSizeClasses[size],
          scrollable && "overflow-y-auto",
          className,
        )}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  );
}

export function ConfirmDialogHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-1.5", className)} {...props} />;
}

export function ConfirmDialogFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "-mx-6 mt-2 -mb-6 flex flex-col-reverse gap-2 border-t border-border bg-surface px-6 pt-4 pb-6 shadow-[0_-10px_18px_-18px_rgb(15_23_42_/_0.45)] sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export function ConfirmDialogTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  );
}

export function ConfirmDialogDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      className={cn("text-sm leading-6 text-muted-foreground", className)}
      {...props}
    />
  );
}

export function ConfirmDialogCancel({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>) {
  return (
    <AlertDialogPrimitive.Cancel asChild>
      <Button className={className} variant="secondary" {...props} />
    </AlertDialogPrimitive.Cancel>
  );
}

export function ConfirmDialogAction({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action>) {
  return (
    <AlertDialogPrimitive.Action asChild>
      <Button className={className} variant="danger" {...props} />
    </AlertDialogPrimitive.Action>
  );
}
