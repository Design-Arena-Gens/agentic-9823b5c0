"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<
    { type: "error" | "success"; message: string } | undefined
  >(undefined);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setStatus(undefined);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, email, password }),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "Registration failed");
      }
      setStatus({
        type: "success",
        message: "Account created. Redirecting to configurator…",
      });
      setTimeout(() => {
        router.replace("/dashboard");
        router.refresh();
      }, 500);
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error ? error.message : "Unable to register now",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="space-y-2">
        <label className="block text-left text-xs font-medium uppercase tracking-widest text-slate-400">
          Name
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none ring-emerald-400/70 transition focus:ring-2"
          placeholder="Ava Brooks"
        />
      </div>
      <div className="space-y-2">
        <label className="block text-left text-xs font-medium uppercase tracking-widest text-slate-400">
          Email
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none ring-emerald-400/70 transition focus:ring-2"
          placeholder="you@example.com"
        />
      </div>
      <div className="space-y-2">
        <label className="block text-left text-xs font-medium uppercase tracking-widest text-slate-400">
          Password
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none ring-emerald-400/70 transition focus:ring-2"
          placeholder="Minimum 8 characters"
        />
      </div>
      {status && (
        <p
          className={`rounded-lg border px-3 py-2 text-xs ${
            status.type === "error"
              ? "border-red-500/40 bg-red-500/10 text-red-200"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          {status.message}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-emerald-500/40 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
