"use client";

import { useState } from "react";

type Item = readonly [string, string];

export function Faq({ items }: { items: readonly Item[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const term = query.trim().toLowerCase();
  const shown = items.map(([q, a], i) => ({ q, a, i })).filter((x) => !term || `${x.q} ${x.a}`.toLowerCase().includes(term));

  return (
    <div className="space-y-5">
      <label className="glass flex items-center gap-3 rounded-full px-5 py-4 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/20">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="shrink-0 text-muted" aria-hidden="true">
          <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for your questions"
          aria-label="Search questions"
          className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
        />
      </label>
      {shown.length === 0 && <p className="text-center text-sm text-muted">No questions match your search.</p>}
      <div className="space-y-3">
        {shown.map(({ q, a, i }) => {
          const isOpen = open === i;
          return (
            <div key={q} className="rounded-2xl border border-line bg-surface/80">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-16 w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-medium"
              >
                {q}
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-muted">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </button>
              <div id={`faq-${i}`} className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden">
                  <p className="mx-5 border-t border-line pt-3 pb-5 text-sm leading-6 text-muted">{a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
