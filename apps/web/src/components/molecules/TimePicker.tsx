import type { InputHTMLAttributes } from "react";

import { Input } from "@/components/atoms/Input";

export function TimePicker(
  props: Omit<InputHTMLAttributes<HTMLInputElement>, "type">,
) {
  return <Input type="time" {...props} />;
}
