"use client";

import { Minus, Plus } from "lucide-react";
import type { InputHTMLAttributes } from "react";

import { IconButton } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";

type NumberInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  value?: number;
  onValueChange?: (value: number) => void;
};

export function NumberInput({
  value = 0,
  onValueChange,
  min,
  max,
  step = 1,
  ...props
}: NumberInputProps) {
  const numericStep = Number(step);
  const minValue = min === undefined ? undefined : Number(min);
  const maxValue = max === undefined ? undefined : Number(max);

  function update(next: number) {
    const clamped = Math.min(
      maxValue ?? Number.POSITIVE_INFINITY,
      Math.max(minValue ?? Number.NEGATIVE_INFINITY, next),
    );
    onValueChange?.(clamped);
  }

  return (
    <div className="flex rounded-md border border-border-strong bg-surface shadow-sm">
      <IconButton
        className="rounded-r-none"
        icon={<Minus aria-hidden className="h-4 w-4" />}
        label="Decrease"
        onClick={() => update(Number(value) - numericStep)}
        type="button"
        variant="ghost"
      />
      <Input
        className="border-0 text-center shadow-none focus:border-transparent"
        max={max}
        min={min}
        onChange={(event) => update(Number(event.target.value))}
        step={step}
        type="number"
        value={value}
        {...props}
      />
      <IconButton
        className="rounded-l-none"
        icon={<Plus aria-hidden className="h-4 w-4" />}
        label="Increase"
        onClick={() => update(Number(value) + numericStep)}
        type="button"
        variant="ghost"
      />
    </div>
  );
}
