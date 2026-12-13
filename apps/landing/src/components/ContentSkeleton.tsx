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

// Esqueleto de un listado de `POSTS_PAGE_LIMIT` = 6 tarjetas, con las mismas
// medidas que el contenido real para que el cambio no mueva la página: 6
// tarjetas, la paginación (botones de 48 px + texto) y, en eventos, el filtro.
// La altura de cada tarjeta es la de una con título de dos líneas, medida sobre
// `NewsCard` y `EventListCard`; el título real puede sumar o restar una línea.
function ListCardSkeleton({ kind }: { kind: "news" | "events" }) {
  return (
    <div
      className={
        kind === "news"
          ? "flex h-[356px] flex-col overflow-hidden rounded-xl border border-franja-border bg-white lg:h-[366px]"
          : "flex h-[520px] flex-col overflow-hidden rounded-xl border border-franja-border bg-white lg:h-[530px]"
      }
    >
      <div className="h-[190px] w-full shrink-0 bg-franja-border lg:h-[200px]" />
      <div className="flex flex-col gap-3 p-[22px]">
        <div className="h-3 w-24 rounded bg-franja-border" />
        <div className="h-6 w-4/5 rounded bg-franja-border" />
        <div className="h-4 w-28 rounded bg-franja-border" />
      </div>
    </div>
  );
}

export function ListSkeleton({ kind }: { kind: "news" | "events" }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <p className="sr-only">Cargando</p>
      <div className="flex flex-col gap-6">
        {kind === "events" ? (
          <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
            <div className="h-12 w-[180px] rounded-lg bg-franja-border" />
            <div className="h-12 w-[220px] rounded-lg bg-franja-border" />
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <ListCardSkeleton key={index} kind={kind} />
          ))}
        </div>
        <div className="flex flex-col gap-6">
          <div className="h-12 w-64 rounded-lg bg-franja-border" />
          <div className="h-[19.5px] w-48 rounded bg-franja-border" />
        </div>
      </div>
    </div>
  );
}

// Esqueleto de un detalle: reserva las partes de medida fija (fecha, imagen
// de portada, resumen) con las mismas alturas que el contenido. El resto del
// largo depende del texto de cada nota y no se puede conocer de antemano.
export function ArticleSkeleton({
  kind = "news",
}: {
  kind?: "news" | "event";
}) {
  const lines = (count: number) =>
    Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className={
          index === count - 1
            ? "h-4 w-2/3 rounded bg-franja-border"
            : "h-4 w-full rounded bg-franja-border"
        }
      />
    ));

  const paragraph = (
    <div className="flex flex-col gap-[10px] py-[5px]">{lines(4)}</div>
  );

  if (kind === "event") {
    return (
      <div role="status" aria-busy="true" aria-live="polite">
        <p className="sr-only">Cargando</p>
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
          <div className="flex w-full flex-col gap-6 lg:max-w-[880px]">
            <div className="aspect-[880/340] h-[220px] w-full rounded-xl bg-franja-border lg:h-[340px]" />
            {paragraph}
            {paragraph}
          </div>
          <div className="h-[420px] w-full rounded-xl bg-franja-surface lg:w-[360px] lg:shrink-0" />
        </div>
      </div>
    );
  }

  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <p className="sr-only">Cargando</p>
      <div className="flex flex-col gap-6">
        <div className="h-4 w-40 rounded bg-franja-border" />
        <div className="aspect-[960/400] h-[220px] w-full rounded-xl bg-franja-border lg:h-[400px]" />
        <div className="flex flex-col gap-0">
          <div className="h-7 w-full rounded bg-franja-border" />
          <div className="mt-0 h-7 w-3/4 rounded bg-franja-border" />
        </div>
        {paragraph}
        {paragraph}
      </div>
    </div>
  );
}
