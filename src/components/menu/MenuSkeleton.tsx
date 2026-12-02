export function MenuSkeleton() {
  return (
    <div className="min-h-dvh bg-[#0B0B0C]" aria-busy="true" aria-label="Загрузка меню">
      <div className="skeleton-dark h-56 w-full" />
      <div className="mx-auto -mt-10 max-w-5xl px-4">
        <div className="skeleton-dark size-20 rounded-2xl" />
        <div className="skeleton-dark mt-4 h-7 w-56 rounded-lg" />
        <div className="skeleton-dark mt-3 h-4 w-full max-w-md rounded" />
        <div className="skeleton-dark mt-2 h-4 w-2/3 max-w-sm rounded" />
        <div className="skeleton-dark mt-6 h-11 w-full rounded-full" />
        <div className="mt-3 flex gap-2">
          {[64, 88, 72, 110, 80].map((w, i) => (
            <div key={i} className="skeleton-dark h-9 shrink-0 rounded-full" style={{ width: w }} />
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl bg-white/[0.04] p-1.5">
              <div className="skeleton-dark aspect-[4/3] rounded-xl" />
              <div className="skeleton-dark mx-1.5 mt-3 h-4 w-3/4 rounded" />
              <div className="skeleton-dark mx-1.5 my-3 h-5 w-1/2 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
