"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo,
  Undo,
} from "lucide-react";

import { IconButton } from "@/components/atoms/Button";
import { Separator } from "@/components/atoms/Separator";
import { cn } from "@/lib/utils";

type RichTextEditorProps = {
  content?: string;
  placeholder?: string;
  onChange?: (html: string) => void;
  className?: string;
};

export function RichTextEditor({
  content = "",
  placeholder = "Write content",
  onChange,
  className,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-40 px-3 py-3 text-sm leading-6 outline-none prose prose-sm max-w-none dark:prose-invert",
      },
    },
    onUpdate: ({ editor: currentEditor }) =>
      onChange?.(currentEditor.getHTML()),
  });

  const actions = [
    {
      label: "Bold",
      icon: Bold,
      active: editor?.isActive("bold"),
      onClick: () => editor?.chain().focus().toggleBold().run(),
    },
    {
      label: "Italic",
      icon: Italic,
      active: editor?.isActive("italic"),
      onClick: () => editor?.chain().focus().toggleItalic().run(),
    },
    {
      label: "Bullet list",
      icon: List,
      active: editor?.isActive("bulletList"),
      onClick: () => editor?.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Ordered list",
      icon: ListOrdered,
      active: editor?.isActive("orderedList"),
      onClick: () => editor?.chain().focus().toggleOrderedList().run(),
    },
    {
      label: "Quote",
      icon: Quote,
      active: editor?.isActive("blockquote"),
      onClick: () => editor?.chain().focus().toggleBlockquote().run(),
    },
  ];

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-surface",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-1 border-b border-border p-2">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <IconButton
              className={
                action.active ? "bg-primary text-primary-foreground" : undefined
              }
              icon={<Icon aria-hidden className="h-4 w-4" />}
              key={action.label}
              label={action.label}
              onClick={action.onClick}
              size="sm"
              type="button"
            />
          );
        })}
        <Separator className="mx-1 h-6" orientation="vertical" />
        <IconButton
          icon={<Undo aria-hidden className="h-4 w-4" />}
          label="Undo"
          onClick={() => editor?.chain().focus().undo().run()}
          size="sm"
          type="button"
        />
        <IconButton
          icon={<Redo aria-hidden className="h-4 w-4" />}
          label="Redo"
          onClick={() => editor?.chain().focus().redo().run()}
          size="sm"
          type="button"
        />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
