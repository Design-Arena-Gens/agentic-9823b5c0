import { redirect } from "next/navigation";
import { getCurrentUserFromCookies } from "@/lib/auth";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const metadata = {
  title: "Admin · Agentic 3D Garage",
};

export default async function AdminPage() {
  const user = await getCurrentUserFromCookies();
  if (!user) {
    redirect("/auth/login");
  }
  if (user.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12">
      <AdminDashboard />
    </div>
  );
}
