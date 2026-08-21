import type { ComponentProps } from "react";
import { Input } from "@/components/atoms/Input";
import { toDateInputValue } from "@/lib/date-time";
export function BusinessDateInput({
  defaultValue,
  ...props
}: Omit<ComponentProps<typeof Input>, "type"> & { defaultValue?: string }) {
  return (
    <Input
      {...props}
      defaultValue={toDateInputValue(defaultValue)}
      type="date"
    />
  );
}
