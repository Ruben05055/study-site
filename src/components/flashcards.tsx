"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Card } from "@/db/schema";

export default function Flashcards({ cards }: { cards: Card[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  if (cards.length === 0) return <p className="panel text-muted">No flashcards yet.</p>;

  const card = cards[Math.min(index, cards.length - 1)];

  function go(step: number) {
    setFlipped(false);
    setIndex((index + step + cards.length) % cards.length);
  }

  return (
    <section aria-label="Flashcards" className="space-y-4">
      <div className="flip">
        {/* The key resets the card, so the next answer never flashes into view */}
        <button key={index} type="button" data-flipped={flipped} onClick={() => setFlipped(!flipped)}
          className="flip-inner w-full cursor-pointer rounded-xl text-left">
          {[
            { side: "Question", text: card.front, hidden: flipped, style: "" },
            { side: "Answer", text: card.back, hidden: !flipped, style: "flip-back" },
          ].map(({ side, text, hidden, style }) => (
            <span key={side} aria-hidden={hidden} className={`index-card ${style}`}>
              <span className="text-sm text-berry">{side}</span>
              <span className="mt-8 flex-1 text-lg">{text}</span>
              <span className="text-sm text-muted">Tap to flip</span>
            </span>
          ))}
        </button>
      </div>
      <p aria-live="polite" className="sr-only">{flipped ? card.back : ""}</p>

      <div className="flex items-center justify-between gap-2">
        <button type="button" className="btn btn-soft" onClick={() => go(-1)}>
          <ChevronLeft aria-hidden className="size-4" />
          Previous
        </button>
        <p className="text-sm text-muted">{index + 1} of {cards.length}</p>
        <button type="button" className="btn btn-primary" onClick={() => go(1)}>
          Next
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>
    </section>
  );
}
