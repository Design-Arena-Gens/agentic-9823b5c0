import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUserFromCookies } from "@/lib/auth";
import LoginForm from "@/components/forms/LoginForm";

export const metadata = {
  title: "Login · Agentic 3D Garage",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { redirect?: string };
}) {
  const user = await getCurrentUserFromCookies();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-[calc(100vh-180px)] items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/70 p-8 shadow-2xl shadow-emerald-500/10 backdrop-blur">
        <div className="space-y-4 text-center">
          <h1 className="text-2xl font-semibold text-emerald-300">
            Welcome back
          </h1>
          <p className="text-sm text-slate-300">
            Sign in to access your garage, saved builds, and AI recommendations.
          </p>
        </div>
        <div className="mt-8">
          <LoginForm redirectPath={searchParams.redirect} />
        </div>
        <div className="mt-6 text-center text-sm text-slate-400">
          New to Agentic 3D Garage?{" "}
          <Link href="/auth/register" className="text-emerald-300 hover:text-emerald-200">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
