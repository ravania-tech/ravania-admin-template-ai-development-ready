"use client";

import { UploadCloud, X } from "lucide-react";
import { useId, useState } from "react";

import { Button, IconButton } from "@/components/atoms/Button";
import { cn } from "@/lib/utils";

type FileUploadProps = {
  accept?: string;
  multiple?: boolean;
  label?: string;
  description?: string;
  onFilesChange?: (files: File[]) => void;
  className?: string;
};

export function FileUpload({
  accept,
  multiple = true,
  label = "Upload files",
  description = "Drag files here or browse from your device.",
  onFilesChange,
  className,
}: FileUploadProps) {
  const id = useId();
  const [files, setFiles] = useState<File[]>([]);

  function update(next: File[]) {
    setFiles(next);
    onFilesChange?.(next);
  }

  return (
    <div className={cn("space-y-3", className)}>
      <label
        className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface-muted px-6 py-8 text-center transition-colors hover:border-primary/50 hover:bg-primary/5"
        htmlFor={id}
      >
        <UploadCloud aria-hidden className="h-8 w-8 text-primary" />
        <span className="mt-3 text-sm font-semibold text-foreground">
          {label}
        </span>
        <span className="mt-1 text-sm text-muted-foreground">
          {description}
        </span>
      </label>
      <input
        accept={accept}
        className="sr-only"
        id={id}
        multiple={multiple}
        onChange={(event) => update(Array.from(event.target.files ?? []))}
        type="file"
      />
      {files.length ? (
        <div className="space-y-2">
          {files.map((file) => (
            <div
              className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface px-3 py-2 text-sm"
              key={`${file.name}-${file.size}`}
            >
              <span className="truncate">{file.name}</span>
              <IconButton
                icon={<X aria-hidden className="h-4 w-4" />}
                label={`Remove ${file.name}`}
                onClick={() => update(files.filter((item) => item !== file))}
                size="icon"
                type="button"
              />
            </div>
          ))}
        </div>
      ) : null}
      {files.length ? (
        <Button
          onClick={() => update([])}
          size="sm"
          type="button"
          variant="ghost"
        >
          Clear files
        </Button>
      ) : null}
    </div>
  );
}
