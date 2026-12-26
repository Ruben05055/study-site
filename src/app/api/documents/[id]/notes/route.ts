import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { getOwnedDocument } from "@/lib/documents";

const Body = z.object({ notes: z.string().max(200_000) });

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const doc = await getOwnedDocument((await params).id);
  if (!doc) return Response.json({ error: "Not found" }, { status: 404 });

  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Bad request" }, { status: 400 });

  await db.update(documents).set({ notes: body.data.notes }).where(eq(documents.id, doc.id));
  return Response.json({ ok: true });
}