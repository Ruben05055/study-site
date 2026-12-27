"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { Bold, Heading2, Italic, List, ListOrdered, Redo2, Undo2 } from "lucide-react";

export default function NoteEditor({ id, notes, locked }: { id: string; notes: string; locked: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
  const pending = useRef<string | null>(null); // edits not yet sent
  const sending = useRef(0);
  const queue = useRef(Promise.resolve()); // saves run one at a time, in order
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const known = useRef(new Set([notes])); // versions this editor already has

  function save() {
    clearTimeout(timer.current);
    queue.current = queue.current.then(async () => {
      const markdown = pending.current;
      if (markdown === null) return;
      pending.current = null;
      sending.current++;
      known.current.add(markdown);
      try {
        const res = await fetch(`/api/documents/${id}/notes`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notes: markdown }),
        });
        if (!res.ok) throw new Error();
        if (pending.current === null) {
          setStatus("saved");
          router.refresh(); // so going Back never shows old notes
        }
      } catch {
        pending.current ??= markdown;
        setStatus("error");
      }
      sending.current--;
    });
  }

  const editor = useEditor({
    extensions: [StarterKit, Markdown],
    content: notes,
    contentType: "markdown",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "notes-prose prose max-w-none min-h-64 px-4 py-4 sm:px-6 [overflow-wrap:anywhere]",
        "aria-label": "Notes",
      },
    },
    onUpdate: ({ editor }) => {
      pending.current = editor.getMarkdown();
      setStatus("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(save, 1000);
    },
  });

  // Load new notes after "Generate again"
  useEffect(() => {
    if (!editor || known.current.has(notes)) return;
    known.current.add(notes);
    pending.current = null;
    editor.commands.setContent(notes, { contentType: "markdown", emitUpdate: false });
  }, [editor, notes]);

  useEffect(() => {
    editor?.setEditable(!locked, false);
  }, [editor, locked]);

  // Warn before closing the tab with unsaved notes
  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (pending.current !== null || sending.current > 0) event.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  // Save right away if you leave the page
  const saveNow = useRef(save);
  useEffect(() => {
    saveNow.current = save;
  });
  useEffect(() => () => saveNow.current(), []);

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold"),
      italic: editor?.isActive("italic"),
      heading: editor?.isActive("heading", { level: 2 }),
      bullets: editor?.isActive("bulletList"),
      numbers: editor?.isActive("orderedList"),
    }),
  });

  const tools = [
    { label: "Bold", Icon: Bold, on: active?.bold, run: () => editor?.chain().focus().toggleBold().run() },
    { label: "Italic", Icon: Italic, on: active?.italic, run: () => editor?.chain().focus().toggleItalic().run() },
    { label: "Heading", Icon: Heading2, on: active?.heading, run: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Bullet list", Icon: List, on: active?.bullets, run: () => editor?.chain().focus().toggleBulletList().run() },
    { label: "Numbered list", Icon: ListOrdered, on: active?.numbers, run: () => editor?.chain().focus().toggleOrderedList().run() },
    { label: "Undo", Icon: Undo2, run: () => editor?.chain().focus().undo().run() },
    { label: "Redo", Icon: Redo2, run: () => editor?.chain().focus().redo().run() },
  ];

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-card">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1 border-b border-line p-2">
        {tools.map(({ label, Icon, on, run }) => (
          <button key={label} type="button" onClick={run} disabled={locked}
            onMouseDown={(e) => e.preventDefault()} // keeps the keyboard open on touch screens
            aria-label={label} aria-pressed={on} title={label}
            className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-blush disabled:opacity-40 aria-pressed:bg-rose">
            <Icon aria-hidden className="size-5" />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
      <p role="status" className="border-t border-line px-4 py-2 text-sm text-muted">
        {locked ? "Paused while generating" : status === "saved" ? "All changes saved" : status === "saving" ? "Saving…" : ""}
        {!locked && status === "error" && (
          <button type="button" className="cursor-pointer text-red-800 underline"
            onClick={() => { setStatus("saving"); save(); }}>
            Could not save. Tap to try again.
          </button>
        )}
      </p>
    </section>
  );
}
