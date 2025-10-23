import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserFromCookies } from "@/lib/auth";
import RegisterForm from "@/components/forms/RegisterForm";

export const metadata = {
  title: "Register · Agentic 3D Garage",
};

export default async function RegisterPage() {
  const user = await getCurrentUserFromCookies();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-[calc(100vh-180px)] items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-emerald-500/10 backdrop-blur">
        <div className="space-y-4 text-center">
          <h1 className="text-2xl font-semibold text-emerald-300">
            Create your Agentic garage
          </h1>
          <p className="text-sm text-slate-300">
            Customize ISO-standard cars, manage assets, and share builds with
            your team.
          </p>
        </div>
        <div className="mt-8">
          <RegisterForm />
        </div>
        <div className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-emerald-300 hover:text-emerald-200">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
