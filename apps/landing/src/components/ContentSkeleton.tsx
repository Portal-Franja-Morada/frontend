function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-franja-border bg-white">
      <div className="aspect-[409/200] h-[190px] w-full bg-franja-border lg:h-[200px]" />
      <div className="flex flex-col gap-3 p-[22px]">
        <div className="h-3 w-24 rounded bg-franja-border" />
        <div className="h-6 w-4/5 rounded bg-franja-border" />
        <div className="h-4 w-28 rounded bg-franja-border" />
      </div>
    </div>
  );
}

export function CardGridSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <p className="sr-only">Cargando</p>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="flex flex-col gap-6"
    >
      <p className="sr-only">Cargando</p>
      <div className="h-4 w-40 rounded bg-franja-border" />
      <div className="aspect-[960/400] h-[220px] w-full rounded-xl bg-franja-border lg:h-[400px]" />
      <div className="h-6 w-3/4 rounded bg-franja-border" />
      <div className="h-4 w-full rounded bg-franja-border" />
      <div className="h-4 w-5/6 rounded bg-franja-border" />
    </div>
  );
}
