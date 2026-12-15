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

const NAV = [
  { href: "/discover", label: "Discover" },
  { href: "/tokens", label: "Tokens" },
  { href: "/rooms/new", label: "Create" },
  { href: "/profile", label: "Profile" },
];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const signedIn = isConfigured && Boolean(await getUserId());
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className={`min-h-dvh ${signedIn ? "pb-24" : "pb-8"} sm:pb-8`}>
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
        {signedIn && <nav className="fixed inset-x-0 bottom-0 grid grid-cols-4 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
          <NavLinks items={NAV} variant="bottom" />
        </nav>}
      </body>
    </html>
  );
}
