import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import Link from "next/link";
import { NavLinks } from "@/components/NavLinks";
import { Logo } from "@/components/Logo";
import { isConfigured } from "@/lib/env";
import { getUserId } from "@/lib/supabase/server";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "VEYRA", template: "%s · VEYRA" },
  description: "Discover together. Learn together. Trade independently.",
};
export const viewport: Viewport = { themeColor: "#0a0d0e" };

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-display", display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--f-body", display: "swap" });

const NAV: { href: string; label: string; icon: "discover" | "tokens" | "create" | "profile" }[] = [
  { href: "/discover", icon: "discover", label: "Discover" },
  { href: "/tokens", icon: "tokens", label: "Tokens" },
  { href: "/rooms/new", icon: "create", label: "Create" },
  { href: "/profile", icon: "profile", label: "Profile" },
];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const signedIn = isConfigured && Boolean(await getUserId());
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className={`min-h-dvh ${signedIn ? "pb-28" : "pb-8"} sm:pb-8`}>
        <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Link href="/" aria-label="VEYRA home"><Logo /></Link>
          {signedIn && <nav className="hidden gap-7 sm:flex"><NavLinks items={NAV} variant="top" /></nav>}
        </header>
        <main className="mx-auto max-w-3xl space-y-6 px-4">
          {isConfigured ? children : (
            <div className="card space-y-2">
              <h1 className="text-lg font-semibold">Connect Supabase to start</h1>
              <p className="text-sm text-muted">Add the variables in .env.example, then restart or redeploy. The README has the steps.</p>
            </div>
          )}
        </main>
        {signedIn && <nav className="fixed inset-x-3 bottom-3 z-10 mb-[env(safe-area-inset-bottom)] grid grid-cols-4 gap-1 rounded-full border border-line bg-surface/90 p-1.5 shadow-lg shadow-black/40 backdrop-blur sm:hidden">
          <NavLinks items={NAV} variant="bottom" />
        </nav>}
      </body>
    </html>
  );
}
