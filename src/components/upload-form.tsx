"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const body = new FormData(event.currentTarget);
    const res = await fetch("/api/documents", { method: "POST", body });
    const data = await res.json();
    if (res.ok) return router.push(`/documents/${data.id}`);
    setError(data.error);
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded border p-4">
      <input type="file" name="file" accept="application/pdf" aria-label="PDF file" required />
      <button className="rounded border px-3 py-1 font-bold disabled:opacity-50" disabled={busy}>
        {busy ? "Uploading…" : "Upload PDF"}
      </button>
      {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
    </form>
  );
}