import { mkdir, writeFile } from "node:fs/promises";
import { extractText, getDocumentProxy } from "unpdf";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { getUser } from "@/lib/session";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_CHARS = 80_000; // about 10 parts for the AI

function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return fail("Please sign in", 401);

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return fail("Choose a PDF file");
  if (file.size > MAX_BYTES) return fail("The file is over 10 MB");

  const bytes = Buffer.from(await file.arrayBuffer());
  // Check the real content, not just the file name
  if (bytes.subarray(0, 5).toString() !== "%PDF-") return fail("That is not a PDF");

  let text: string;
  try {
    const pdf = await getDocumentProxy(new Uint8Array(bytes));
    const { text: pages } = await extractText(pdf);
    text = pages.join("\n\n").replaceAll("\u0000", "").trim();
  } catch {
    return fail("Could not read this PDF");
  }
  if (!text) return fail("No text found. Scanned PDFs need OCR.");
  if (text.length > MAX_CHARS) return fail("Too long. Split the PDF into chapters.");

  // Never use the uploaded name as the file path
  const filePath = `uploads/${crypto.randomUUID()}.pdf`;
  await mkdir("uploads", { recursive: true });
  await writeFile(filePath, bytes);

  const title = file.name.replace(/\.pdf$/i, "").slice(0, 200);
  const [doc] = await db
    .insert(documents)
    .values({ userId: user.id, title, filePath, text })
    .returning({ id: documents.id });

  return Response.json({ id: doc.id });
}