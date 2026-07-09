import type { InputHTMLAttributes } from "react";

import { Input } from "@/components/atoms/Input";
import { InputGroup } from "@/components/molecules/InputGroup";

type PhoneInputProps = InputHTMLAttributes<HTMLInputElement> & {
  countryCode?: string;
};

export function PhoneInput({
  countryCode = "+1",
  inputMode = "tel",
  ...props
}: PhoneInputProps) {
  return (
    <InputGroup prefix={countryCode}>
      <Input autoComplete="tel" inputMode={inputMode} type="tel" {...props} />
    </InputGroup>
  );
}
