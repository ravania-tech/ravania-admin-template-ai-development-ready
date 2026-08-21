"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Input } from "@/components/atoms/Input";
import {
  formatExactDecimal,
  normalizeExactDecimalInputValue,
  normalizeUserDecimal,
} from "@/lib/exact-decimal";

export function ExactDecimalInput({
  name,
  value,
  defaultValue,
  maximumFractionDigits,
  onValueChange,
  onBlur,
  onFocus,
  required,
  ...props
}: Omit<
  ComponentProps<typeof Input>,
  "defaultValue" | "name" | "onChange" | "type" | "value"
> & {
  name: string;
  value?: string | null;
  defaultValue?: string | null;
  maximumFractionDigits?: number;
  onValueChange?: (value: string) => void;
}) {
  const controlledKey =
    value === undefined
      ? null
      : `${value ?? ""}\u0000${maximumFractionDigits ?? ""}`;
  const [lastControlledKey, setLastControlledKey] = useState(controlledKey);
  const [state, setState] = useState(() =>
    normalizeExactDecimalInputValue(
      value === undefined ? defaultValue : value,
      maximumFractionDigits,
    ),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  if (controlledKey !== null && controlledKey !== lastControlledKey) {
    setLastControlledKey(controlledKey);
    setState(normalizeExactDecimalInputValue(value, maximumFractionDigits));
  }
  useEffect(() => {
    inputRef.current?.setCustomValidity(
      state.invalid ? "Enter a valid decimal value." : "",
    );
  }, [state.invalid]);
  function parseInput(input: string) {
    return validateExactDecimalInput(input, {
      required: Boolean(required),
      maximumFractionDigits,
    });
  }
  return (
    <>
      <Input
        {...props}
        inputMode="decimal"
        invalid={state.invalid || props.invalid}
        ref={inputRef}
        onBlur={(event) => {
          const next = parseInput(event.currentTarget.value);
          if (next === null) {
            setState({
              canonical: "",
              display: event.currentTarget.value,
              invalid: true,
            });
            onValueChange?.("");
            event.currentTarget.setCustomValidity(
              "Enter a valid decimal value.",
            );
          } else {
            setState({
              canonical: next,
              display: formatExactDecimal(next, { fallback: "" }),
              invalid: false,
            });
            event.currentTarget.setCustomValidity("");
            onValueChange?.(next);
          }
          onBlur?.(event);
        }}
        onChange={(event) => {
          const next = parseInput(event.currentTarget.value);
          const nextInvalid = next === null;
          event.currentTarget.setCustomValidity(
            nextInvalid ? "Enter a valid decimal value." : "",
          );
          if (next === null) {
            setState({
              canonical: "",
              display: event.currentTarget.value,
              invalid: true,
            });
            onValueChange?.("");
          } else {
            setState({
              canonical: next,
              display: event.currentTarget.value,
              invalid: false,
            });
            onValueChange?.(next);
          }
        }}
        onFocus={(event) => {
          setState((current) => ({
            ...current,
            display: current.canonical,
          }));
          onFocus?.(event);
        }}
        required={required}
        type="text"
        value={state.display}
      />
      <input
        disabled={state.invalid}
        name={name}
        type="hidden"
        value={state.canonical}
      />
    </>
  );
}

export function validateExactDecimalInput(
  input: string,
  options: { required?: boolean; maximumFractionDigits?: number } = {},
) {
  if (!input.trim()) return options.required ? null : "";
  const normalized = normalizeUserDecimal(input);
  if (!normalized) return null;
  return options.maximumFractionDigits !== undefined &&
    (normalized.split(".")[1]?.length ?? 0) > options.maximumFractionDigits
    ? null
    : normalized;
}
