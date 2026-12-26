"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function GenerateButton({ id, hasNotes }: { id: string; hasNotes: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function generate() {
    if (hasNotes && !confirm("This replaces your current notes. Continue?")) return;
    setBusy(true);
    try {
      let total = 1;
      for (let part = 0; part < total; part++) {
        setStatus(part === 0 ? "Working on part 1…" : `Working on part ${part + 1} of ${total}…`);
        const res = await fetch(`/api/documents/${id}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ part }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        total = data.total;
        router.refresh();
      }
      setStatus("Done");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong");
    }
    setBusy(false);
  }

  return (
    <div>
      <button className="rounded border px-3 py-1 font-bold disabled:opacity-50"
        onClick={generate} disabled={busy}>
        {busy ? "Generating…" : "Generate study set"}
      </button>
      <p role="status">{status}</p>
    </div>
  );
}