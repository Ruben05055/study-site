"use client";

import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";

export default function NoteEditor({ id, notes }: { id: string; notes: string }) {
  const [status, setStatus] = useState("");
  const editor = useEditor({
    extensions: [StarterKit, Markdown],
    content: notes,
    contentType: "markdown",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose dark:prose-invert max-w-none rounded border p-4",
        "aria-label": "Notes",
      },
    },
  });

  async function save() {
    if (!editor) return;
    const res = await fetch(`/api/documents/${id}/notes`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: editor.getMarkdown() }),
    });
    setStatus(res.ok ? "Saved" : "Could not save");
  }

  return (
    <section>
      <h2 className="mb-2 text-xl font-bold">Notes</h2>
      <EditorContent editor={editor} />
      <button className="mt-2 rounded border px-3 py-1" onClick={save}>Save notes</button>
      <span role="status" className="ml-2">{status}</span>
    </section>
  );
}