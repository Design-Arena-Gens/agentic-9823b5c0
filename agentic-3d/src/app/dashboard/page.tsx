import { redirect } from "next/navigation";
import Configurator from "@/components/dashboard/Configurator";
import { getCurrentUserFromCookies } from "@/lib/auth";

export const metadata = {
  title: "Configurator · Agentic 3D Garage",
};

export default async function DashboardPage() {
  const user = await getCurrentUserFromCookies();
  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12">
      <Configurator />
    </div>
  );
}
