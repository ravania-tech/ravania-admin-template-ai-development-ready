import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover",
        secondary:
          "border border-border-strong bg-surface text-foreground shadow-sm hover:border-primary/40 hover:bg-surface-muted",
        outline:
          "border border-border-strong bg-transparent text-foreground hover:border-primary/40 hover:bg-surface-muted",
        ghost: "text-muted-foreground hover:bg-primary/8 hover:text-primary",
        danger:
          "border border-danger/25 bg-danger/10 text-danger hover:bg-danger/15",
        warning:
          "border border-warning/25 bg-warning/10 text-warning hover:bg-warning/15",
        link: "h-auto rounded-none px-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "min-h-9 px-3 py-1.5 text-xs",
        md: "min-h-11 px-4 py-2",
        lg: "min-h-12 px-5 py-2.5",
        icon: "h-10 w-10 px-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
  };

export function Button({
  asChild = false,
  className,
  variant = "primary",
  size = "md",
  type = "button",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  if (asChild) {
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </Comp>
    );
  }

  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      type={asChild ? undefined : type}
      {...props}
    >
      {loading ? (
        <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
      ) : null}
      {children}
    </Comp>
  );
}

type IconButtonProps = Omit<ButtonProps, "children"> & {
  label: string;
  icon: ReactNode;
};

export function IconButton({
  label,
  icon,
  size = "icon",
  variant = "ghost",
  ...props
}: IconButtonProps) {
  return (
    <Button aria-label={label} size={size} variant={variant} {...props}>
      {icon}
    </Button>
  );
}
