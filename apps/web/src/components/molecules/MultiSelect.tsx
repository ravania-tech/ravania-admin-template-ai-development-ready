"use client";

import { Check, ChevronsUpDown, X } from "lucide-react";

import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/molecules/Command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/molecules/Popover";
import type { ComboboxOption } from "@/components/molecules/Combobox";
import { cn } from "@/lib/utils";
import {
  selectionContentClassName,
  selectionOptionTextClassName,
  selectionTriggerClassName,
} from "@/components/molecules/selection-layout";

type MultiSelectProps = {
  options: ComboboxOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  ariaLabel?: string;
};

export function MultiSelect({
  options,
  value,
  onValueChange,
  placeholder = "Select options",
  ariaLabel,
}: MultiSelectProps) {
  function toggle(optionValue: string) {
    onValueChange(
      value.includes(optionValue)
        ? value.filter((item) => item !== optionValue)
        : [...value, optionValue],
    );
  }

  const selectedOptions = options.filter((option) =>
    value.includes(option.value),
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          aria-label={ariaLabel}
          className={cn(
            "min-h-10 w-full justify-between font-normal",
            selectionTriggerClassName,
          )}
          variant="outline"
        >
          <span className="flex min-w-0 flex-wrap gap-1">
            {selectedOptions.length ? (
              selectedOptions.slice(0, 3).map((option) => (
                <Badge key={option.value} tone="neutral">
                  {option.label}
                </Badge>
              ))
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </span>
          {selectedOptions.length > 3 ? (
            <span className="shrink-0 text-xs text-muted-foreground">
              +{selectedOptions.length - 3}
            </span>
          ) : null}
          <ChevronsUpDown aria-hidden className="h-4 w-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          "w-[var(--radix-popover-trigger-width)] p-0",
          selectionContentClassName,
        )}
        collisionPadding={16}
      >
        <Command>
          <CommandInput placeholder="Search options" />
          <CommandList>
            <CommandEmpty>No option found.</CommandEmpty>
            {options.map((option) => (
              <CommandItem
                key={option.value}
                onSelect={() => toggle(option.value)}
                value={option.label}
              >
                <Check
                  aria-hidden
                  className={cn(
                    "h-4 w-4",
                    value.includes(option.value) ? "opacity-100" : "opacity-0",
                  )}
                />
                <span className={selectionOptionTextClassName}>
                  {option.label}
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
        {selectedOptions.length ? (
          <div className="border-t border-border p-2">
            <Button
              className="w-full"
              onClick={() => onValueChange([])}
              size="sm"
              type="button"
              variant="ghost"
            >
              <X aria-hidden className="h-4 w-4" />
              Clear
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
