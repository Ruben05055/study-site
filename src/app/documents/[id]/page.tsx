import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getOwnedDocument } from "@/lib/documents";
import AppHeader from "@/components/app-header";
import StudyWorkspace from "@/components/study-workspace";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const doc = await getOwnedDocument((await params).id);
  if (!doc) notFound();

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4 sm:py-8">
        <Link href="/" className="inline-flex min-h-12 items-center gap-2 text-berry">
          <ArrowLeft aria-hidden className="size-4" />
          Back to your files
        </Link>
        <h1 className="text-xl font-semibold [overflow-wrap:anywhere] sm:text-3xl">
          {doc.title.replaceAll("_", " ")}
        </h1>
        {/* Only send what the screen needs, not the whole PDF text */}
        <StudyWorkspace id={doc.id} notes={doc.notes} cards={doc.cards} quiz={doc.quiz} />
      </main>
    </>
  );
}
