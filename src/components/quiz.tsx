"use client";

import { useState } from "react";
import type { Question } from "@/db/schema";

export default function Quiz({ questions }: { questions: Question[] }) {
  const [picked, setPicked] = useState<Record<number, string>>({});
  if (questions.length === 0) return null;

  const score = questions.filter((q, i) => picked[i] === q.correct).length;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Quiz (score: {score} of {questions.length})</h2>
      {questions.map((q, i) => (
        <fieldset key={i} className="space-y-2">
          <legend className="font-bold">{i + 1}. {q.question}</legend>
          {q.options.map((option, j) => (
            <button key={j} className="block w-full rounded border p-2 text-left"
              disabled={picked[i] !== undefined}
              onClick={() => setPicked({ ...picked, [i]: option })}>
              {option}
            </button>
          ))}
          {picked[i] !== undefined && (
            <p role="status">
              {picked[i] === q.correct ? "Correct!" : `Not quite. Answer: ${q.correct}`}
            </p>
          )}
        </fieldset>
      ))}
    </section>
  );
}