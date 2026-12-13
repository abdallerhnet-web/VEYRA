export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-3">
      {[0, 1, 2].map((i) => <div key={i} className="card h-20 animate-pulse" />)}
    </div>
  );
}
