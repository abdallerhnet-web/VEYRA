"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="card space-y-3">
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="text-sm text-muted">We could not load this page. Check your connection and try again.</p>
      <button onClick={reset} className="btn-primary">Try again</button>
    </div>
  );
}
