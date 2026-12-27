"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button type="button" className="btn btn-soft" onClick={signOut}>
      <LogOut aria-hidden className="size-4" />
      Sign out
    </button>
  );
}
