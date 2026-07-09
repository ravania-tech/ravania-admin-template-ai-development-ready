"use client";

import * as MenubarPrimitive from "@radix-ui/react-menubar";
import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

export function Menubar({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof MenubarPrimitive.Root>) {
  return (
    <MenubarPrimitive.Root
      className={cn(
        "flex h-10 items-center rounded-lg border border-border bg-surface p-1 shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

export function MenubarTrigger({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof MenubarPrimitive.Trigger>) {
  return (
    <MenubarPrimitive.Trigger
      className={cn(
        "flex cursor-default select-none items-center rounded-md px-3 py-1.5 text-sm font-semibold outline-none focus:bg-primary/8 focus:text-primary data-[state=open]:bg-primary/8 data-[state=open]:text-primary",
        className,
      )}
      {...props}
    />
  );
}

export const MenubarMenu = MenubarPrimitive.Menu;
export const MenubarSeparator = MenubarPrimitive.Separator;

export function MenubarContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof MenubarPrimitive.Content>) {
  return (
    <MenubarPrimitive.Portal>
      <MenubarPrimitive.Content
        align="start"
        className={cn(
          "z-50 min-w-48 overflow-hidden rounded-lg border border-border bg-surface p-1 text-foreground shadow-soft",
          className,
        )}
        sideOffset={8}
        {...props}
      />
    </MenubarPrimitive.Portal>
  );
}

export function MenubarItem({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof MenubarPrimitive.Item>) {
  return (
    <MenubarPrimitive.Item
      className={cn(
        "flex cursor-default select-none items-center rounded-md px-2.5 py-2 text-sm font-medium outline-none focus:bg-primary/8 focus:text-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
