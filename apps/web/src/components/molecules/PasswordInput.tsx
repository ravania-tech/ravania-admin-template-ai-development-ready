"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";

import { IconButton } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={cn("relative", className)}>
      <Input
        className="pr-10"
        type={visible ? "text" : "password"}
        {...props}
      />
      <IconButton
        className="absolute top-1/2 right-1 -translate-y-1/2"
        icon={
          visible ? (
            <EyeOff aria-hidden className="h-4 w-4" />
          ) : (
            <Eye aria-hidden className="h-4 w-4" />
          )
        }
        label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible((current) => !current)}
        size="icon"
        type="button"
      />
    </div>
  );
}
