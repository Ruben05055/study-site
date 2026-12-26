import Link from "next/link";
import { notFound } from "next/navigation";
import { getOwnedDocument } from "@/lib/documents";
import GenerateButton from "@/components/generate-button";
import NoteEditor from "@/components/note-editor";
import Flashcards from "@/components/flashcards";
import Quiz from "@/components/quiz";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const doc = await getOwnedDocument((await params).id);
  if (!doc) notFound();

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-4">
      <Link href="/" className="underline">Back to my files</Link>
      <h1 className="text-2xl font-bold">{doc.title}</h1>
      <GenerateButton id={doc.id} hasNotes={doc.notes !== ""} />
      {doc.notes && <NoteEditor key={doc.notes} id={doc.id} notes={doc.notes} />}
      <Flashcards cards={doc.cards} />
      <Quiz questions={doc.quiz} />
    </main>
  );
}