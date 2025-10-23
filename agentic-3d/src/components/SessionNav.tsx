"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/hooks/useSession";

export default function SessionNav() {
  const { user, isLoading } = useSession();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    router.replace("/");
    router.refresh();
  }

  if (isLoading) {
    return (
      <div className="text-xs text-slate-500">
        Loading…
      </div>
    );
  }

  if (!user) {
    return (
      <a
        href="/auth/login"
        className="rounded-full border border-emerald-400/60 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400 hover:text-slate-900"
      >
        Sign in
      </a>
    );
  }

  return (
    <div className="flex items-center gap-3 text-xs text-slate-300">
      <div className="flex items-center gap-2 rounded-full border border-slate-700 px-3 py-1">
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-200">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <span>{user.name}</span>
      </div>
      <button
        onClick={handleLogout}
        className="rounded-full border border-slate-700 px-3 py-1 text-xs transition hover:border-emerald-400 hover:text-emerald-300"
      >
        Logout
      </button>
    </div>
  );
}
