import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { isConfigured } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "VEYRA", template: "%s · VEYRA" },
  description: "Discover together. Learn together. Trade independently.",
};
export const viewport: Viewport = { themeColor: "#0a0d0e" };

const NAV = [
  { href: "/", label: "Discover" },
  { href: "/tokens", label: "Tokens" },
  { href: "/rooms/new", label: "Create" },
  { href: "/profile", label: "Profile" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh pb-24 sm:pb-8">
        <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Link href="/" aria-label="VEYRA home"><Logo /></Link>
          <nav className="hidden gap-6 text-sm text-muted sm:flex">
            {NAV.map((item) => <Link key={item.href} href={item.href} className="hover:text-ink">{item.label}</Link>)}
          </nav>
        </header>
        <main className="mx-auto max-w-3xl space-y-6 px-4">
          {isConfigured ? children : (
            <div className="card space-y-2">
              <h1 className="text-lg font-semibold">Connect Supabase to start</h1>
              <p className="text-sm text-muted">Add the variables in .env.example, then restart or redeploy. The README has the steps.</p>
            </div>
          )}
        </main>
        <nav className="fixed inset-x-0 bottom-0 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:hidden">
          {NAV.map((item) => <Link key={item.href} href={item.href} className="py-4 text-center text-sm font-medium">{item.label}</Link>)}
        </nav>
      </body>
    </html>
  );
}
