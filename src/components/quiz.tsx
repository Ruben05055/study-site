"use client";

import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import type { Question } from "@/db/schema";

export default function Quiz({ questions }: { questions: Question[] }) {
  const [picked, setPicked] = useState<Record<number, string>>({});
  if (questions.length === 0) return <p className="panel text-muted">No quiz yet.</p>;

  const answered = Object.keys(picked).length;
  const score = questions.filter((q, i) => picked[i] === q.correct).length;

  return (
    <section aria-label="Quiz" className="space-y-4">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2">
        <p role="status" className="font-medium">
          Score: {score} of {questions.length}
          <span className="ml-2 font-normal text-muted">({answered} answered)</span>
        </p>
        {answered > 0 && (
          <button type="button" className="btn btn-soft" onClick={() => setPicked({})}>
            <RotateCcw aria-hidden className="size-4" />
            Try again
          </button>
        )}
      </div>

      {questions.map((q, i) => (
        <div key={i} role="group" aria-labelledby={`question-${i}`} className="panel space-y-2">
          <h2 id={`question-${i}`} className="font-medium">{i + 1}. {q.question}</h2>
          {q.options.map((option, j) => {
            const done = picked[i] !== undefined;
            const right = done && option === q.correct;
            const wrong = picked[i] === option && option !== q.correct;
            return (
              <button key={j} type="button" disabled={done}
                onClick={() => setPicked({ ...picked, [i]: option })}
                className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left [overflow-wrap:anywhere] ${
                  right ? "border-green-700 bg-green-50 text-green-900"
                  : wrong ? "border-red-700 bg-red-50 text-red-900"
                  : "border-line enabled:cursor-pointer enabled:hover:bg-blush"}`}>
                <span className="min-w-0 flex-1">{option}</span>
                {right && <><Check aria-hidden className="size-5 shrink-0" /><span className="sr-only">Correct answer</span></>}
                {wrong && <><X aria-hidden className="size-5 shrink-0" /><span className="sr-only">Your answer is wrong</span></>}
              </button>
            );
          })}
          {picked[i] !== undefined && (
            <p role="status" className="text-sm">
              {picked[i] === q.correct ? "Correct!" : "Not quite. The right answer is marked with a check."}
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
