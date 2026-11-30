export default function CartLoading() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <div className="mb-6 h-7 w-24 animate-pulse rounded bg-[#1a1a1a]" />
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-[12px] bg-[#151515]" />
        ))}
      </div>
    </div>
  );
}
