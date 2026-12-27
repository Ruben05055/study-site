"use client";

import { useState } from "react";
import type { Card, Question } from "@/db/schema";
import GenerateButton from "./generate-button";
import NoteEditor from "./note-editor";
import Flashcards from "./flashcards";
import Quiz from "./quiz";

const TABS = ["Notes", "Flashcards", "Quiz"] as const;
type Tab = (typeof TABS)[number];

export default function StudyWorkspace({ id, notes, cards, quiz }: {
  id: string;
  notes: string;
  cards: Card[];
  quiz: Question[];
}) {
  const [tab, setTab] = useState<Tab>("Notes");
  const [generating, setGenerating] = useState(false);

  // Left and right arrow keys move between tabs
  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = TABS[(index + step + TABS.length) % TABS.length];
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <div className="space-y-2">
      <GenerateButton id={id} hasNotes={notes !== ""} onBusyChange={setGenerating} />

      {notes !== "" && (
        <>
          {/* Tabs stay at the top while you scroll */}
          <div className="sticky top-0 z-10 bg-page py-2">
            <div role="tablist" aria-label="Study tools"
              className="grid grid-cols-3 gap-1 rounded-full border border-line bg-blush p-1">
              {TABS.map((name, index) => (
                <button key={name} id={`tab-${name}`} type="button" role="tab"
                  aria-selected={tab === name} aria-controls={`panel-${name}`}
                  tabIndex={tab === name ? 0 : -1}
                  onClick={() => setTab(name)} onKeyDown={(e) => onKeyDown(e, index)}
                  className="min-h-11 cursor-pointer rounded-full px-2 font-medium aria-selected:bg-card aria-selected:text-berry">
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Panels stay mounted, so switching tabs never loses your place */}
          <div role="tabpanel" id="panel-Notes" aria-labelledby="tab-Notes" hidden={tab !== "Notes"}>
            <NoteEditor id={id} notes={notes} locked={generating} />
          </div>
          <div role="tabpanel" id="panel-Flashcards" aria-labelledby="tab-Flashcards" hidden={tab !== "Flashcards"}>
            <Flashcards key={cards[0]?.front} cards={cards} />
          </div>
          <div role="tabpanel" id="panel-Quiz" aria-labelledby="tab-Quiz" hidden={tab !== "Quiz"}>
            <Quiz key={quiz[0]?.question} questions={quiz} />
          </div>
        </>
      )}
    </div>
  );
}
