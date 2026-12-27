import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">We couldn’t find that page</h1>
      <p className="mt-2 text-muted">The link may be wrong, or the file belongs to another account.</p>
      <Link href="/" className="btn btn-primary mt-6">Go to your files</Link>
    </main>
  );
}
