import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { FileText } from "lucide-react";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { getUser } from "@/lib/session";
import AppHeader from "@/components/app-header";
import UploadForm from "@/components/upload-form";

export default async function Home() {
  const user = await getUser();
  if (!user) redirect("/login");

  const docs = await db
    .select({
      id: documents.id,
      title: documents.title,
      cards: documents.cards,
      quiz: documents.quiz,
      createdAt: documents.createdAt,
    })
    .from(documents)
    .where(eq(documents.userId, user.id))
    .orderBy(desc(documents.createdAt));

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-6 sm:py-10">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl">Your study files</h1>
          <p className="mt-2 text-muted">Upload a PDF to turn it into notes, flashcards and a quiz.</p>
        </div>

        <UploadForm />

        {docs.length === 0 ? (
          <p className="text-center text-muted">No files yet. Your first upload will appear here.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {docs.map((doc) => (
              <li key={doc.id} className="min-w-0">
                <Link href={`/documents/${doc.id}`}
                  className="panel flex h-full items-start gap-3 transition-colors hover:bg-blush">
                  <FileText aria-hidden className="mt-0.5 size-6 shrink-0 text-berry" />
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-medium [overflow-wrap:anywhere]">{doc.title.replaceAll("_", " ")}</span>
                    <span className="mt-2 block text-sm text-muted">
                      {doc.cards.length
                        ? `${doc.cards.length} flashcards, ${doc.quiz.length} questions`
                        : "Not generated yet"}
                    </span>
                    <span className="block text-sm text-muted">
                      Added {doc.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
