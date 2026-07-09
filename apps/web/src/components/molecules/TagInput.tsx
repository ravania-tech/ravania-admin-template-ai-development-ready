"use client";

import { X } from "lucide-react";
import { KeyboardEvent, useState } from "react";

import { Badge } from "@/components/atoms/Badge";
import { IconButton } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { cn } from "@/lib/utils";

type TagInputProps = {
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  className?: string;
};

export function TagInput({
  value,
  onValueChange,
  placeholder = "Type and press Enter",
  className,
}: TagInputProps) {
  const [draft, setDraft] = useState("");

  function addTag() {
    const next = draft.trim();
    if (!next || value.includes(next)) {
      setDraft("");
      return;
    }
    onValueChange([...value, next]);
    setDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag();
    }
  }

  return (
    <div
      className={cn(
        "flex min-h-10 flex-wrap items-center gap-2 rounded-md border border-border bg-surface px-2 py-1 shadow-sm focus-within:border-primary",
        className,
      )}
    >
      {value.map((tag) => (
        <Badge className="gap-1 pr-1" key={tag} tone="neutral">
          {tag}
          <IconButton
            className="h-4 w-4"
            icon={<X aria-hidden className="h-3 w-3" />}
            label={`Remove ${tag}`}
            onClick={() => onValueChange(value.filter((item) => item !== tag))}
            type="button"
          />
        </Badge>
      ))}
      <Input
        className="h-8 min-w-36 flex-1 border-0 px-1 shadow-none focus:border-transparent"
        onBlur={addTag}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        value={draft}
      />
    </div>
  );
}
