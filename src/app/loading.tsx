export default function Loading() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-10" aria-busy="true">
      <p className="sr-only">Loading…</p>
      <div className="h-8 w-1/2 animate-pulse rounded-lg bg-blush" />
      <div className="h-40 animate-pulse rounded-2xl bg-blush" />
      <div className="h-24 animate-pulse rounded-2xl bg-blush" />
    </main>
  );
}
