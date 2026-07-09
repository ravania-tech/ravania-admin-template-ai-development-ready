import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export const inputVariants = cva(
  "w-full rounded-md border border-border-strong bg-surface text-foreground shadow-sm outline-none transition-colors placeholder:text-muted disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70",
  {
    variants: {
      inputSize: {
        sm: "min-h-9 px-2.5 py-1.5 text-xs",
        md: "min-h-11 px-3 py-2 text-sm",
        lg: "min-h-12 px-3.5 py-2.5 text-base",
      },
      invalid: {
        true: "border-danger focus:border-danger focus:ring-2 focus:ring-danger/15",
        false: "focus:border-primary focus:ring-2 focus:ring-primary/15",
      },
    },
    defaultVariants: {
      inputSize: "md",
      invalid: false,
    },
  },
);

export type InputProps = InputHTMLAttributes<HTMLInputElement> &
  VariantProps<typeof inputVariants>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, inputSize, invalid, ...props },
  ref,
) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(inputVariants({ inputSize, invalid }), className)}
      ref={ref}
      {...props}
    />
  );
});
