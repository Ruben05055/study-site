"use client";

import { useState } from "react";
import type { Card } from "@/db/schema";

export default function Flashcards({ cards }: { cards: Card[] }) {
  const [count, setCount] = useState(0);
  const [flipped, setFlipped] = useState(false);
  if (cards.length === 0) return null;

  const index = count % cards.length;

  return (
    <section>
      <h2 className="mb-2 text-xl font-bold">Flashcards ({index + 1} of {cards.length})</h2>
      <button className="min-h-40 w-full rounded border p-6 text-lg"
        onClick={() => setFlipped(!flipped)}>
        {flipped ? cards[index].back : cards[index].front}
      </button>
      <button className="mt-2 underline" onClick={() => { setCount(count + 1); setFlipped(false); }}>
        Next card
      </button>
    </section>
  );
}