import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { getUser } from "./session";

// Returns the document only if the signed-in user owns it
export async function getOwnedDocument(id: string) {
  const user = await getUser();
  if (!user || !z.uuid().safeParse(id).success) return null;

  const [doc] = await db
    .select()
    .from(documents)
    .where(and(eq(documents.id, id), eq(documents.userId, user.id)));
  return doc ?? null;
}