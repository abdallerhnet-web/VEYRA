"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; icon: "discover" | "tokens" | "create" | "profile" };

const PATHS: Record<Item["icon"], string> = {
  discover: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3.5-12.5-2 5-5 2 2-5 5-2Z",
  tokens: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5",
  create: "M12 5v14M5 12h14",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c0-3.3 3.1-6 7-6s7 2.7 7 6",
};

function Icon({ name }: { name: Item["icon"] }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function NavLinks({ items, variant }: { items: Item[]; variant: "top" | "bottom" }) {
  const path = usePathname();
  return (
    <>
      {items.map((item) => {
        const active = path.startsWith(item.href);
        const cls =
          variant === "top"
            ? `text-sm transition-colors ${active ? "text-ink" : "text-muted hover:text-ink"}`
            : `flex flex-col items-center gap-0.5 rounded-full px-1 py-2 text-[11px] font-medium transition-colors ${active ? "bg-white/10 text-ink" : "text-muted"}`;
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cls}>
            {variant === "bottom" && <Icon name={item.icon} />}
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
