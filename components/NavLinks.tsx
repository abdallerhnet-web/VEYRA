"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ items, variant }: { items: { href: string; label: string }[]; variant: "top" | "bottom" }) {
  const path = usePathname();
  return (
    <>
      {items.map((item) => {
        const active = item.href === "/" ? path === "/" : path.startsWith(item.href);
        const base = variant === "top" ? "text-sm transition-colors" : "py-4 text-center text-sm font-medium transition-colors";
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`${base} ${active ? "text-ink" : "text-muted hover:text-ink"}`}>
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
