import type { HTMLAttributes } from "react";

import { CopyButton } from "@/components/molecules/CopyButton";
import { cn } from "@/lib/utils";

type CodeBlockProps = HTMLAttributes<HTMLPreElement> & {
  code: string;
  language?: string;
};

export function CodeBlock({
  className,
  code,
  language = "tsx",
  ...props
}: CodeBlockProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-slate-400">
        <span>{language}</span>
        <CopyButton value={code} />
      </div>
      <pre
        className={cn("overflow-x-auto p-4 text-sm leading-6", className)}
        {...props}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
