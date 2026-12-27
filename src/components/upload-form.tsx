"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CloudUpload, LoaderCircle } from "lucide-react";

export default function UploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function choose(next: File | undefined) {
    if (!next || busy) return;
    setError("");
    if (!next.name.toLowerCase().endsWith(".pdf")) return setError("Choose a PDF file.");
    if (next.size > 10 * 1024 * 1024) return setError("That file is over 10 MB. Try a smaller one.");
    setFile(next);
  }

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return setError("Choose a PDF first.");
    setBusy(true);
    setError("");
    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch("/api/documents", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      router.push(`/documents/${data.id}`);
    } catch (error) {
      setError((error as Error).message || "Upload failed. Try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={upload} className="space-y-3">
      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files[0]); }}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-rose-dark px-4 py-8 text-center has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-berry ${dragging ? "bg-blush" : "bg-card"}`}
      >
        <CloudUpload aria-hidden className="size-10 text-berry" />
        <span className="max-w-full font-medium [overflow-wrap:anywhere]">
          {file ? file.name : "Choose a PDF"}
        </span>
        <span className="text-sm text-muted">
          {file ? "Tap to pick a different file" : "Up to 10 MB, with text you can select"}
        </span>
        <input type="file" accept="application/pdf,.pdf" className="sr-only"
          onChange={(e) => choose(e.target.files?.[0])} />
      </label>

      {error && <p role="alert" className="alert">{error}</p>}

      <button className="btn btn-primary w-full sm:w-auto" disabled={busy}>
        {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
        {busy ? "Reading your PDF…" : "Upload PDF"}
      </button>
    </form>
  );
}
