"use client";

import { Search, X } from "lucide-react";
import type { InputHTMLAttributes } from "react";

import { IconButton } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { cn } from "@/lib/utils";

type SearchInputProps = InputHTMLAttributes<HTMLInputElement> & {
  onClear?: () => void;
};

export function SearchInput({
  className,
  value,
  onClear,
  placeholder = "Search",
  ...props
}: SearchInputProps) {
  const hasValue = typeof value === "string" && value.length > 0;

  return (
    <div className={cn("relative", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input className="pl-9 pr-9" placeholder={placeholder} value={value} {...props} />
      {hasValue && onClear ? (
        <IconButton
          className="absolute right-1 top-1/2 -translate-y-1/2"
          icon={<X aria-hidden className="h-4 w-4" />}
          label="Clear search"
          onClick={onClear}
          size="icon"
          type="button"
        />
      ) : null}
    </div>
  );
}
