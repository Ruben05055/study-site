"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted">Check your internet connection, since your database is online.</p>
      <button type="button" className="btn btn-primary mt-6" onClick={reset}>Try again</button>
    </main>
  );
}
