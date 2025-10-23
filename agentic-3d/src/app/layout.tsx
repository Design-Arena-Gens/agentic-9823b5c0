import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ensureSeedData } from "@/lib/seed";
import { ReactNode } from "react";
import Link from "next/link";
import { Toaster } from "sonner";
import SessionNav from "@/components/SessionNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Agentic 3D Garage",
  description:
    "Interactive 3D car modification studio with ISO-aligned models and customization library.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  if (process.env.NODE_ENV !== "production" || process.env.MONGODB_URI) {
    await ensureSeedData();
  }

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-slate-950 text-slate-100 antialiased`}
      >
        <div className="relative flex min-h-screen flex-col">
          <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
            <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
              <Link href="/" className="text-xl font-semibold">
                Agentic 3D Garage
              </Link>
              <div className="flex items-center gap-6 text-sm font-medium">
                <div className="flex items-center gap-4">
                  <NavLink href="/dashboard">Configurator</NavLink>
                  <NavLink href="/profile">Profile</NavLink>
                  <NavLink href="/admin">Admin</NavLink>
                </div>
                <SessionNav />
              </div>
            </nav>
          </header>
          <main className="flex-1 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            {children}
          </main>
          <footer className="border-t border-slate-800 bg-slate-950/80">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4 text-xs text-slate-400">
              <span>© {new Date().getFullYear()} Agentic 3D Garage</span>
              <span>ISO-ready vehicle catalog · Vercel deployable</span>
            </div>
          </footer>
        </div>
        <Toaster
          position="top-center"
          theme="dark"
          toastOptions={{ style: { background: "#0f172a", color: "#a7f3d0" } }}
        />
      </body>
    </html>
  );
}

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="text-slate-300 transition hover:text-emerald-400"
    >
      {children}
    </Link>
  );
}
