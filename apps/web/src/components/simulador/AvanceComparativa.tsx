import { cn } from "@franja/ui/lib/utils";
import { useNumeroAnimado } from "../../hooks/use-numero-animado";
import type { SimuladorAvance, SimuladorPlanRef } from "../../types/simulador";

// El backend manda `porcentaje` de 0 a 100 (2 decimales); el diseño lo muestra
// con un decimal y coma ("17,1 %").
function formatPorcentaje(porcentaje: number): string {
  return `${porcentaje.toLocaleString("es-AR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} %`;
}

function Creditos({
  creditos,
}: {
  creditos: NonNullable<SimuladorAvance["creditos"]>;
}) {
  const aprobadas = Math.round(useNumeroAnimado(creditos.aprobadas));
  const total = Math.round(useNumeroAnimado(creditos.total));
  const porcentaje = useNumeroAnimado(creditos.porcentaje);
  return (
    <p className="text-[13px] leading-5 text-franja-dark">
      {aprobadas} de {total} créditos ({formatPorcentaje(porcentaje)})
    </p>
  );
}

function TarjetaDeAvance({
  etiqueta,
  avance,
  destacada = false,
}: {
  etiqueta: string;
  avance: SimuladorAvance;
  destacada?: boolean;
}) {
  const { aprobadas, total, porcentaje } = avance.materias;
  const ancho = Math.min(100, Math.max(0, porcentaje));
  const aprobadasVisibles = Math.round(useNumeroAnimado(aprobadas));
  const totalVisible = Math.round(useNumeroAnimado(total));
  const porcentajeVisible = useNumeroAnimado(porcentaje);
  const escala = Math.min(1, Math.max(0, porcentajeVisible / 100));
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-2 rounded-[10px] p-4 tabular-nums",
        destacada
          ? "border border-franja-morada bg-franja-rose"
          : "bg-franja-surface",
      )}
    >
      <p
        className={cn(
          "text-xs leading-[18px] font-bold",
          destacada ? "text-franja-morada" : "text-franja-muted",
        )}
      >
        {etiqueta}
      </p>
      <p
        className={cn(
          "text-[26px] leading-[34px] font-bold",
          destacada ? "text-franja-morada" : "text-franja-dark",
        )}
      >
        {formatPorcentaje(porcentajeVisible)}
      </p>
      <div
        role="progressbar"
        aria-label={etiqueta}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ancho)}
        className="h-1.5 overflow-hidden rounded-[3px] bg-franja-border"
      >
        <div
          className={cn(
            "h-full w-full origin-left",
            destacada ? "bg-franja-morada" : "bg-franja-muted",
          )}
          style={{ transform: `scaleX(${escala})` }}
        />
      </div>
      <p className="text-[13px] leading-5 text-franja-dark">
        {aprobadasVisibles} de {totalVisible} materias aprobadas
      </p>
      {avance.creditos ? <Creditos creditos={avance.creditos} /> : null}
    </div>
  );
}

export function AvanceComparativa({
  planOrigen,
  planDestino,
  avanceOrigen,
  avanceDestino,
}: {
  planOrigen: SimuladorPlanRef;
  planDestino: SimuladorPlanRef;
  avanceOrigen: SimuladorAvance;
  avanceDestino: SimuladorAvance;
}) {
  return (
    <section
      aria-labelledby="simulador-avance-titulo"
      className="flex flex-col gap-4 rounded-xl border border-franja-border bg-white p-5 lg:flex-row lg:items-center lg:gap-8 lg:p-7"
    >
      <div className="flex flex-col gap-2.5 lg:w-[380px] lg:shrink-0">
        <h2
          id="simulador-avance-titulo"
          className="text-xl leading-7 font-bold text-franja-dark"
        >
          Tu avance en cada plan
        </h2>
        <div className="flex items-start gap-2">
          <img
            src="/simulador/icono-info.svg"
            alt=""
            width={16}
            height={16}
            className="mt-0.5 shrink-0"
          />
          <p className="text-[13px] leading-5 text-franja-dark">
            El Plan {planDestino.anio} cuenta solo las materias con equivalencia
            completa. Las parciales y con taller no suman a este porcentaje.
          </p>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 items-stretch gap-2">
        <TarjetaDeAvance
          etiqueta={`PLAN ACTUAL · ${planOrigen.anio}`}
          avance={avanceOrigen}
        />
        <span className="flex size-8 shrink-0 items-center self-center justify-center rounded-full border border-franja-border bg-white">
          <img
            src="/simulador/icono-flecha.svg"
            alt=""
            width={16}
            height={16}
          />
        </span>
        <TarjetaDeAvance
          etiqueta={`PLAN ${planDestino.anio}`}
          avance={avanceDestino}
          destacada
        />
      </div>
    </section>
  );
}
