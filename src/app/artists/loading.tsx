export default function ArtistsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <div className="mb-10 h-8 w-40 animate-pulse rounded bg-[#1a1a1a]" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded bg-[#151515]" />
        ))}
      </div>
    </div>
  );
}
