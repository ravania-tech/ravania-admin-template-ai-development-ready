"use client";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Input } from "@/components/atoms/Input";
import {
  normalizeDateTimeInputValue,
  validateDateTimeInput,
} from "@/lib/date-time";
export function DateTimeInput({
  name,
  value,
  defaultValue,
  timeZone = "UTC",
  onValueChange,
  required,
  ...props
}: Omit<
  ComponentProps<typeof Input>,
  "defaultValue" | "name" | "onChange" | "type" | "value"
> & {
  name: string;
  value?: string | null;
  defaultValue?: string | null;
  timeZone?: string;
  onValueChange?: (value: string) => void;
}) {
  const controlledKey =
    value === undefined ? null : `${value ?? ""}\u0000${timeZone}`;
  const [lastControlledKey, setLastControlledKey] = useState(controlledKey);
  const [state, setState] = useState(() =>
    normalizeDateTimeInputValue(
      value === undefined ? defaultValue : value,
      timeZone,
    ),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  if (controlledKey !== null && controlledKey !== lastControlledKey) {
    setLastControlledKey(controlledKey);
    setState(normalizeDateTimeInputValue(value, timeZone));
  }
  useEffect(() => {
    inputRef.current?.setCustomValidity(
      state.invalid ? "Enter a valid date and time." : "",
    );
  }, [state.invalid]);
  return (
    <>
      <Input
        {...props}
        invalid={state.invalid || props.invalid}
        ref={inputRef}
        onChange={(event) => {
          const next = event.currentTarget.value;
          const parsed = validateDateTimeInput(
            next,
            timeZone,
            Boolean(required),
          );
          const nextInvalid = parsed === null;
          event.currentTarget.setCustomValidity(
            nextInvalid ? "Enter a valid date and time." : "",
          );
          if (parsed === null) {
            setState({ canonical: "", display: next, invalid: true });
            onValueChange?.("");
          } else {
            setState({ canonical: parsed, display: next, invalid: false });
            onValueChange?.(parsed);
          }
        }}
        required={required}
        type="datetime-local"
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
