import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card space-y-3">
      <h1 className="text-lg font-semibold">Not found</h1>
      <p className="text-sm text-muted">This room does not exist, or it is private and you need an invite link.</p>
      <Link href="/" className="btn-ghost">Back to rooms</Link>
    </div>
  );
}
