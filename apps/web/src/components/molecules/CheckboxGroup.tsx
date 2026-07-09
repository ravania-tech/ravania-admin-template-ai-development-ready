"use client";

import { Checkbox } from "@/components/atoms/Checkbox";
import { Label } from "@/components/atoms/Label";
import type { ComboboxOption } from "@/components/molecules/Combobox";

type CheckboxGroupProps = {
  options: ComboboxOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
};

export function CheckboxGroup({
  options,
  value,
  onValueChange,
}: CheckboxGroupProps) {
  function toggle(optionValue: string) {
    onValueChange(
      value.includes(optionValue)
        ? value.filter((item) => item !== optionValue)
        : [...value, optionValue],
    );
  }

  return (
    <div className="grid gap-2">
      {options.map((option) => (
        <Label
          className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm font-normal"
          key={option.value}
        >
          <Checkbox
            checked={value.includes(option.value)}
            onCheckedChange={() => toggle(option.value)}
          />
          {option.label}
        </Label>
      ))}
    </div>
  );
}
