import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { makeStudySet, splitText, writeNotes } from "@/lib/ai";
import { getOwnedDocument } from "@/lib/documents";

const Body = z.object({ part: z.number().int().min(0) });

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const doc = await getOwnedDocument((await params).id);
  if (!doc) return Response.json({ error: "Not found" }, { status: 404 });

  const parts = splitText(doc.text);
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success || body.data.part >= parts.length) {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  const { part } = body.data;

  try {
    const notes = await writeNotes(parts[part]);
    const set = await makeStudySet(parts[part]);
    const first = part === 0;

    await db
      .update(documents)
      .set({
        notes: first ? notes : `${doc.notes}\n\n${notes}`,
        cards: first ? set.cards : [...doc.cards, ...set.cards],
        quiz: first ? set.quiz : [...doc.quiz, ...set.quiz],
      })
      .where(eq(documents.id, doc.id));

    return Response.json({ total: parts.length });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "The AI step failed. Is Ollama running?" }, { status: 500 });
  }
}