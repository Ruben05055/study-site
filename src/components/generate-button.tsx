"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Sparkles } from "lucide-react";

export default function GenerateButton({ id, hasNotes, onBusyChange }: {
  id: string;
  hasNotes: boolean;
  onBusyChange: (busy: boolean) => void;
}) {
  const router = useRouter();
  const [progress, setProgress] = useState<{ part: number; total: number } | null>(null);
  const [error, setError] = useState("");
  const busy = progress !== null;

  async function generate() {
    if (hasNotes && !confirm("This replaces your notes, flashcards and quiz. Continue?")) return;
    setError("");
    onBusyChange(true);
    try {
      let total = 1;
      for (let part = 0; part < total; part++) {
        setProgress({ part, total });
        const res = await fetch(`/api/documents/${id}/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ part }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error);
        total = data.total;
        router.refresh();
      }
    } catch (error) {
      setError((error as Error).message || "Generation failed. Try again.");
    }
    setProgress(null);
    onBusyChange(false);
  }

  const label = busy ? "Generating…" : hasNotes ? "Generate again" : "Generate study set";

  return (
    <div className={hasNotes ? "space-y-3" : "panel space-y-3 text-center"}>
      {!hasNotes && (
        <p className="text-muted">Make notes, flashcards and a quiz from this PDF. It can take a few minutes.</p>
      )}
      <button type="button" className={`btn ${hasNotes ? "btn-soft" : "btn-primary w-full sm:w-auto"}`}
        onClick={generate} disabled={busy}>
        {busy
          ? <LoaderCircle aria-hidden className="size-4 animate-spin" />
          : <Sparkles aria-hidden className="size-4" />}
        {label}
      </button>

      {progress && (
        <div className="space-y-2">
          <p role="status" className="text-sm">
            {progress.part === 0
              ? "Working on part 1. Keep this page open."
              : `Working on part ${progress.part + 1} of ${progress.total}. Keep this page open.`}
          </p>
          <div role="progressbar" aria-label="Generating study set" aria-valuemin={0}
            aria-valuemax={progress.total} aria-valuenow={progress.part}
            className="h-3 overflow-hidden rounded-full bg-blush">
            <div className="h-full rounded-full bg-rose-dark transition-all"
              style={{ width: `${Math.max(8, (progress.part / progress.total) * 100)}%` }} />
          </div>
        </div>
      )}
      {error && <p role="alert" className="alert">{error}</p>}
    </div>
  );
}
