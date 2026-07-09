"use client";

import { useRef } from "react";

import { Input } from "@/components/atoms/Input";

type OtpInputProps = {
  length?: number;
  value: string;
  onValueChange: (value: string) => void;
};

export function OtpInput({ length = 6, value, onValueChange }: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const chars = Array.from({ length }, (_, index) => value[index] ?? "");

  return (
    <div className="flex gap-2">
      {chars.map((char, index) => (
        <Input
          aria-label={`Digit ${index + 1}`}
          className="h-11 w-11 text-center text-base font-semibold"
          inputMode="numeric"
          key={index}
          maxLength={1}
          onChange={(event) => {
            const nextValue = event.target.value.replace(/\D/g, "").slice(-1);
            const next = chars.slice();
            next[index] = nextValue;
            onValueChange(next.join("").slice(0, length));
            if (nextValue && index < length - 1) {
              refs.current[index + 1]?.focus();
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !char && index > 0) {
              refs.current[index - 1]?.focus();
            }
          }}
          ref={(node) => {
            refs.current[index] = node;
          }}
          value={char}
        />
      ))}
    </div>
  );
}
