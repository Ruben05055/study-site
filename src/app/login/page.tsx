import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { getUser } from "@/lib/session";
import UploadForm from "@/components/upload-form";
import SignOutButton from "@/components/sign-out-button";

export default async function Home() {
  const user = await getUser();
  if (!user) redirect("/login");

  const docs = await db
    .select({ id: documents.id, title: documents.title })
    .from(documents)
    .where(eq(documents.userId, user.id))
    .orderBy(desc(documents.createdAt));

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My study files</h1>
        <SignOutButton />
      </header>
      <UploadForm />
      {docs.length === 0 && <p>No files yet. Upload your first PDF.</p>}
      <ul className="space-y-2">
        {docs.map((doc) => (
          <li key={doc.id}>
            <Link className="block rounded border p-3" href={`/documents/${doc.id}`}>
              {doc.title}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}