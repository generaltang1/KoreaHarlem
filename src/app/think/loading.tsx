export default function ThinkLoading() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <div className="mb-8 h-6 w-24 animate-pulse rounded bg-[#1a1a1a]" />
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-[8px] bg-[#151515]" />
        ))}
      </div>
    </div>
  );
}
