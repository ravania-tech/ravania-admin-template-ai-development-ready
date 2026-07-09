"use client";

import type { LucideIcon } from "lucide-react";

import { RadioGroup, RadioGroupItem } from "@/components/atoms/Radio";
import { cn } from "@/lib/utils";

type RadioCardOption = {
  label: string;
  value: string;
  description?: string;
  icon?: LucideIcon;
};

type RadioCardGroupProps = {
  options: RadioCardOption[];
  value?: string;
  onValueChange?: (value: string) => void;
};

export function RadioCardGroup({
  options,
  value,
  onValueChange,
}: RadioCardGroupProps) {
  return (
    <RadioGroup
      className="grid gap-3 sm:grid-cols-2"
      onValueChange={onValueChange}
      value={value}
    >
      {options.map((option) => {
        const Icon = option.icon;
        const active = value === option.value;
        return (
          <label
            className={cn(
              "flex cursor-pointer gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm transition-colors hover:border-primary",
              active && "border-primary bg-primary/5",
            )}
            key={option.value}
          >
            <RadioGroupItem className="mt-0.5" value={option.value} />
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                {Icon ? <Icon aria-hidden className="h-4 w-4" /> : null}
                {option.label}
              </span>
              {option.description ? (
                <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </span>
          </label>
        );
      })}
    </RadioGroup>
  );
}
