"use client";

import { ImageIcon } from "lucide-react";
import { useMemo, useState } from "react";

import { AspectRatio } from "@/components/atoms/AspectRatio";
import { FileUpload } from "@/components/molecules/FileUpload";

export function ImageUpload() {
  const [file, setFile] = useState<File | null>(null);
  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file],
  );

  return (
    <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
      <AspectRatio
        className="overflow-hidden rounded-lg border border-border bg-surface-muted"
        ratio={1}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt="Selected upload preview"
            className="h-full w-full object-cover"
            src={preview}
          />
        ) : (
          <div className="grid h-full place-items-center text-muted-foreground">
            <ImageIcon aria-hidden className="h-8 w-8" />
          </div>
        )}
      </AspectRatio>
      <FileUpload
        accept="image/*"
        description="PNG, JPG, GIF, or SVG."
        label="Upload image"
        multiple={false}
        onFilesChange={(files) => setFile(files[0] ?? null)}
      />
    </div>
  );
}
