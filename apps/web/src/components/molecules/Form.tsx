"use client";

import {
  Controller,
  FormProvider,
  useFormContext,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import type { ComponentProps, HTMLAttributes, ReactNode } from "react";

import { Label } from "@/components/atoms/Label";
import { cn } from "@/lib/utils";

export const Form = FormProvider;

export function FormItem({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("space-y-2", className)} {...props} />;
}

export function FormLabel({
  className,
  ...props
}: ComponentProps<typeof Label>) {
  return <Label className={cn(className)} {...props} />;
}

export function FormDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("text-xs leading-5 text-muted-foreground", className)}
      {...props}
    />
  );
}

export function FormMessage({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  if (!children) {
    return null;
  }

  return (
    <p className={cn("text-xs leading-5 text-danger", className)} {...props}>
      {children}
    </p>
  );
}

type ControlledFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = Omit<ControllerProps<TFieldValues, TName>, "render"> & {
  label: string;
  description?: string;
  required?: boolean;
  children: ControllerProps<TFieldValues, TName>["render"];
};

export function ControlledFormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  label,
  description,
  required = false,
  children,
  ...props
}: ControlledFieldProps<TFieldValues, TName>) {
  const form = useFormContext<TFieldValues>();
  const fieldState = form.getFieldState(props.name, form.formState);

  return (
    <Controller
      {...props}
      render={(renderProps) => (
        <FormItem>
          <FormLabel>
            {label}
            {required ? (
              <>
                <span aria-hidden className="ml-1 text-danger">
                  *
                </span>
                <span className="sr-only"> (required)</span>
              </>
            ) : null}
          </FormLabel>
          {children(renderProps)}
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
          <FormMessage>{fieldState.error?.message as ReactNode}</FormMessage>
        </FormItem>
      )}
    />
  );
}
