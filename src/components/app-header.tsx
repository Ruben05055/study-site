import Link from "next/link";
import { NotebookPen } from "lucide-react";
import SignOutButton from "./sign-out-button";

export default function AppHeader() {
  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex min-h-12 items-center gap-2 text-lg font-semibold">
          <span className="grid size-10 place-items-center rounded-xl bg-rose">
            <NotebookPen aria-hidden className="size-5" />
          </span>
          Study Space
        </Link>
        <SignOutButton />
      </div>
    </header>
  );
}
