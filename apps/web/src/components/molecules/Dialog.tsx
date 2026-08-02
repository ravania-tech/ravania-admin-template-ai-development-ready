"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentPropsWithoutRef, HTMLAttributes } from "react";

import { IconButton } from "@/components/atoms/Button";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

type DialogSize = "sm" | "md" | "lg" | "xl" | "fullscreen";
type DialogPosition = "center" | "top" | "bottom";

type DialogContentProps = ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> & {
  position?: DialogPosition;
  scrollable?: boolean;
  size?: DialogSize;
};

const dialogSizeClasses: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  fullscreen:
    "h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] md:h-[calc(100dvh-3rem)] md:max-w-[calc(100%-3rem)]",
};

const dialogPositionClasses: Record<DialogPosition, string> = {
  center: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
  top: "left-1/2 top-6 -translate-x-1/2",
  bottom: "bottom-6 left-1/2 -translate-x-1/2",
};

export function DialogContent({
  className,
  children,
  position = "center",
  scrollable = false,
  size = "md",
  ...props
}: DialogContentProps) {
  const isFullscreen = size === "fullscreen";

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-950/45" />
      <DialogPrimitive.Content
        className={cn(
          "fixed z-50 grid w-[calc(100%-2rem)] gap-4 rounded-lg border border-border bg-surface p-6 text-foreground shadow-soft",
          dialogPositionClasses[position],
          dialogSizeClasses[size],
          !isFullscreen && "max-h-[calc(100dvh-2rem)]",
          scrollable && "overflow-y-auto",
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close asChild>
          <IconButton
            className="absolute top-3 right-3 h-9 w-9"
            icon={<X aria-hidden className="h-4 w-4" />}
            label="Close dialog"
            size="icon"
          />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-1.5 pr-10", className)} {...props} />;
}

export function DialogFooter({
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

export function DialogTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn("text-sm leading-6 text-muted-foreground", className)}
      {...props}
    />
  );
}
