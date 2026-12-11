import { cn } from "@franja/ui/lib/utils";

function Bone({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-md bg-franja-border motion-safe:animate-pulse",
        className,
      )}
    />
  );
}

function FilaBone() {
  return (
    <div className="flex flex-col gap-2 rounded-[10px] border border-franja-border bg-white p-3.5">
      <Bone className="h-5 w-full" />
      <Bone className="h-4 w-2/3" />
      <Bone className="h-6 w-1/2 rounded-full" />
    </div>
  );
}

function ListadoBone({ filas }: { filas: number }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3 rounded-xl border border-franja-border bg-white p-4 lg:p-5">
      <div className="flex items-center gap-2">
        <Bone className="h-5 w-28" />
        <Bone className="h-6 w-7 rounded-full" />
      </div>
      <Bone className="h-5 w-full" />
      {Array.from({ length: filas }, (_, i) => (
        <FilaBone key={i} />
      ))}
    </div>
  );
}

/** Estado "Cargando": la misma estructura de la pantalla con bloques en gris. */
export function SimuladorSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-6">
      <span className="sr-only">Cargando el simulador…</span>

      <div className="overflow-hidden rounded-xl border border-franja-border bg-white">
        <div className="flex gap-4 border-l-[6px] border-franja-border bg-franja-surface py-6 pr-6 pl-5">
          <Bone className="size-12 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Bone className="h-4 w-1/3" />
            <Bone className="h-4 w-1/4" />
            <Bone className="h-7 w-full" />
            <Bone className="h-5 w-2/3" />
          </div>
        </div>
        <div className="flex flex-col gap-6 py-5 pr-5 pl-[26px] lg:flex-row lg:gap-10 lg:py-7 lg:pr-7 lg:pl-[34px]">
          <div className="flex min-w-0 flex-1 flex-col gap-5">
            <div className="flex flex-col gap-2.5">
              <Bone className="h-5 w-3/4" />
              <Bone className="h-5 w-full" />
              <FilaBone />
            </div>
            <Bone className="h-[68px] w-full rounded-[10px]" />
          </div>
          <div className="flex flex-col gap-2.5 lg:w-[520px] lg:shrink-0">
            <Bone className="h-5 w-1/2" />
            <Bone className="h-5 w-full" />
            <div className="flex flex-col gap-px overflow-hidden rounded-[10px] border border-franja-border">
              {Array.from({ length: 5 }, (_, i) => (
                <Bone key={i} className="h-10 w-full rounded-none" />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-franja-border bg-white p-5 lg:flex-row lg:items-center lg:gap-8 lg:p-7">
        <div className="flex flex-col gap-2.5 lg:w-[380px] lg:shrink-0">
          <Bone className="h-7 w-3/4" />
          <Bone className="h-14 w-full" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Bone className="h-[134px] flex-1 rounded-[10px]" />
          <Bone className="size-8 shrink-0 rounded-full" />
          <Bone className="h-[134px] flex-1 rounded-[10px]" />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Bone className="h-7 w-1/2" />
          <Bone className="h-5 w-1/3" />
        </div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-5">
          <ListadoBone filas={1} />
          <ListadoBone filas={2} />
          <ListadoBone filas={1} />
        </div>
      </div>
    </div>
  );
}
