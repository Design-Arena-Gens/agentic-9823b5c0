import { redirect } from "next/navigation";
import { getCurrentUserFromCookies } from "@/lib/auth";
import ProfileForm from "@/components/forms/ProfileForm";

export const metadata = {
  title: "Profile · Agentic 3D Garage",
};

export default async function ProfilePage() {
  const user = await getCurrentUserFromCookies();
  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-12">
      <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-8 shadow-lg shadow-emerald-500/10">
        <h1 className="text-2xl font-semibold text-emerald-300">Profile</h1>
        <p className="mt-2 text-sm text-slate-400">
          Update your contact details, change password, and adjust personalization.
        </p>
        <div className="mt-8">
          <ProfileForm
            initial={{
              name: user.name,
              email: user.email,
              avatarUrl: user.avatarUrl,
            }}
          />
        </div>
      </div>
    </div>
  );
}
