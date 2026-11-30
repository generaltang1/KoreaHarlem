export default function WorksLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
      <div className="mb-10 h-8 w-32 animate-pulse rounded bg-neutral-200" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-[4/3] animate-pulse rounded bg-neutral-100" />
        ))}
      </div>
    </div>
  );
}
