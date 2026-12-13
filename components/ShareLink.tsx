"use client";

import { useState } from "react";

export function ShareLink({ url }: { url: string }) {
  const [status, setStatus] = useState("Copy");
  async function share() {
    try {
      if (navigator.share) await navigator.share({ url });
      else {
        await navigator.clipboard.writeText(url);
        setStatus("Copied");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") setStatus("Select and copy");
    }
  }
  return (
    <div className="flex gap-2">
      <input readOnly value={url} aria-label="Share link" className="input min-w-0 flex-1 text-sm text-muted" />
      <button type="button" onClick={share} className="btn-ghost">{status}</button>
    </div>
  );
}
