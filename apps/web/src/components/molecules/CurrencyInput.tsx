import type { InputHTMLAttributes } from "react";

import { Input } from "@/components/atoms/Input";
import { InputGroup } from "@/components/molecules/InputGroup";

type CurrencyInputProps = InputHTMLAttributes<HTMLInputElement> & {
  currency?: string;
};

export function CurrencyInput({
  currency = "USD",
  inputMode = "decimal",
  ...props
}: CurrencyInputProps) {
  return (
    <InputGroup prefix={currency}>
      <Input inputMode={inputMode} type="text" {...props} />
    </InputGroup>
  );
}
