"use client";

import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

export const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors hover:bg-surface-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
  {
    variants: {
      size: {
        sm: "h-8 px-2.5",
        md: "h-10 px-3",
        icon: "h-10 w-10 px-0",
      },
      variant: {
        default: "text-muted-foreground",
        outline: "border border-border bg-surface text-foreground shadow-sm",
      },
    },
    defaultVariants: {
      size: "md",
      variant: "default",
    },
  },
);

type ToggleProps = ComponentPropsWithoutRef<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>;

export function Toggle({ className, size, variant, ...props }: ToggleProps) {
  return (
    <TogglePrimitive.Root
      className={cn(toggleVariants({ size, variant }), className)}
      {...props}
    />
  );
}
