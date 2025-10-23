"use client";

import { useState } from "react";
import { toast } from "sonner";

interface ProfileFormProps {
  initial: {
    name: string;
    email: string;
    avatarUrl?: string;
  };
}

export default function ProfileForm({ initial }: ProfileFormProps) {
  const [name, setName] = useState(initial.name);
  const [avatarUrl, setAvatarUrl] = useState(initial.avatarUrl ?? "");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = { name };
      if (avatarUrl) payload.avatarUrl = avatarUrl;
      if (password) payload.password = password;

      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "Failed to update profile");
      }
      toast.success("Profile updated");
      setPassword("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Profile update failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div>
        <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Email (read only)
        </label>
        <input
          type="email"
          value={initial.email}
          disabled
          className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-sm text-slate-400"
        />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Display Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none ring-emerald-400/70 transition focus:ring-2"
        />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Avatar URL
        </label>
        <input
          type="url"
          value={avatarUrl}
          onChange={(event) => setAvatarUrl(event.target.value)}
          placeholder="https://"
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none ring-emerald-400/70 transition focus:ring-2"
        />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          New Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Leave blank to keep current password"
          className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 outline-none ring-emerald-400/70 transition focus:ring-2"
        />
      </div>
      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-emerald-500/40 transition hover:bg-emerald-300 disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
