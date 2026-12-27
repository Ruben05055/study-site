"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle, NotebookPen } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [isNew, setIsNew] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    try {
      const { error } = isNew
        ? await authClient.signUp.email({ email, password, name: email.split("@")[0] })
        : await authClient.signIn.email({ email, password });
      if (error) throw new Error(error.message);
      router.push("/");
      router.refresh();
    } catch (error) {
      setError((error as Error).message || "Something went wrong. Try again.");
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4 py-10">
      <div className="mb-8 text-center">
        <span className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-rose">
          <NotebookPen aria-hidden className="size-7" />
        </span>
        <h1 className="text-3xl font-semibold">{isNew ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-muted">Turn your PDFs into notes, flashcards and quizzes.</p>
      </div>

      <div className="relative">
        <div aria-hidden className="absolute inset-0 -rotate-3 rounded-2xl bg-blush" />
        <form onSubmit={handleSubmit} className="panel relative space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
            <input id="email" name="email" type="email" autoComplete="email" className="field" required />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
            <div className="relative">
              <input id="password" name="password" className="field pr-14" minLength={8} required
                type={showPassword ? "text" : "password"}
                autoComplete={isNew ? "new-password" : "current-password"} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-xl text-muted">
                {showPassword ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
              </button>
            </div>
            {isNew && <p className="mt-1 text-sm text-muted">Use at least 8 characters.</p>}
          </div>

          {error && <p role="alert" className="alert">{error}</p>}

          <button className="btn btn-primary w-full" disabled={busy}>
            {busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
            {isNew ? "Create account" : "Sign in"}
          </button>
        </form>
      </div>

      <button type="button" className="mt-6 min-h-12 cursor-pointer text-berry underline"
        onClick={() => { setIsNew(!isNew); setError(""); }}>
        {isNew ? "I already have an account" : "Create a new account"}
      </button>
    </main>
  );
}
