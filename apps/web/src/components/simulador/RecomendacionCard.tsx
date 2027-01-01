import { useState } from "react";
import { formatMateriaLabel } from "@franja/ui/lib/materia-label";
import { cn } from "@franja/ui/lib/utils";
import { CalendarioPlanes } from "./CalendarioPlanes";
import {
  AYUDA_RECOMENDACIONES,
  AYUDA_RECOMENDACION_TRIGGER,
  RecomendacionAyudaDialog,
} from "./RecomendacionAyuda";
import { simuladorMesLabel } from "../../lib/simulador-options";
import type {
  SimuladorPlanRef,
  SimuladorRecomendacion,
} from "../../types/simulador";

type Tipo = SimuladorRecomendacion["tipo"];

const TRANSICION_COLOR =
  "transition-colors duration-(--motion-slow) ease-(--ease-franja-in-out)";

// Texto de interfaz por tipo (lo define el diseño, no el backend). `titulo` y
// `motivo` sí vienen del backend y se muestran tal cual llegan.
const TIPO_STYLE: Record<
  Tipo,
  {
    etiqueta: string;
    icono: string;
    contenedor: string;
    chapa: string;
    texto: string;
    titulo: string;
  }
> = {
  cambiar: {
    etiqueta: AYUDA_RECOMENDACIONES.cambiar.etiqueta,
    icono: "/simulador/icono-cambiar.svg",
    contenedor: "border-franja-gold bg-franja-morada text-white",
    chapa: "bg-franja-gold",
    texto: "",
    titulo: "text-2xl font-bold",
  },
  esperar: {
    etiqueta: AYUDA_RECOMENDACIONES.esperar.etiqueta,
    icono: "/simulador/icono-esperar.svg",
    contenedor: "border-franja-gold bg-franja-surface",
    chapa: "bg-franja-gold",
    texto: "text-franja-muted",
    titulo: "text-xl font-semibold text-franja-dark",
  },
  terminar: {
    etiqueta: AYUDA_RECOMENDACIONES.terminar.etiqueta,
    icono: "/simulador/icono-terminar.svg",
    contenedor: "border-[#246448] bg-[#edf6f0]",
    chapa: "bg-[#246448]",
    texto: "text-[#246448]",
    titulo: "text-[22px] font-bold text-[#246448]",
  },
};

function RecomendacionEncabezado({
  recomendacion,
  onAbrirAyuda,
}: {
  recomendacion: SimuladorRecomendacion;
  onAbrirAyuda: () => void;
}) {
  const style = TIPO_STYLE[recomendacion.tipo];
  const claro = recomendacion.tipo !== "cambiar";
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-l-[6px] py-6 pr-6 pl-5 lg:flex-row lg:gap-4",
        TRANSICION_COLOR,
        style.contenedor,
      )}
    >
      <div
        className={cn(
          "relative flex size-12 shrink-0 items-center justify-center rounded-full",
          TRANSICION_COLOR,
          style.chapa,
        )}
      >
        {/* Los tres íconos apilados, para fundir uno en otro. */}
        {(Object.keys(TIPO_STYLE) as Tipo[]).map((tipo) => (
          <img
            key={tipo}
            src={TIPO_STYLE[tipo].icono}
            alt=""
            width={22}
            height={22}
            className={cn(
              "absolute transition-opacity duration-(--motion-slow)",
              tipo !== recomendacion.tipo && "opacity-0",
            )}
          />
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p
          className={cn(
            "text-xs leading-[18px] font-bold",
            TRANSICION_COLOR,
            style.texto,
          )}
        >
          RECOMENDACIÓN ·{" "}
          {simuladorMesLabel(recomendacion.mesEvaluado).toUpperCase()}{" "}
          {recomendacion.anioEvaluado}
        </p>
        <p
          className={cn(
            "text-xs leading-[18px] font-bold",
            TRANSICION_COLOR,
            style.texto,
          )}
        >
          {style.etiqueta}
        </p>
        <h2 className={cn("leading-7", TRANSICION_COLOR, style.titulo)}>
          {recomendacion.titulo}
        </h2>
        <p
          className={cn(
            "text-base leading-[26px]",
            TRANSICION_COLOR,
            claro ? "text-franja-dark" : "text-white",
          )}
        >
          {recomendacion.motivo}
        </p>
        <button
          type="button"
          onClick={onAbrirAyuda}
          className={cn(
            "self-start text-[13px] leading-5 font-bold underline underline-offset-2",
            TRANSICION_COLOR,
            claro ? "text-franja-morada" : "text-franja-gold",
          )}
        >
          {AYUDA_RECOMENDACION_TRIGGER}
        </button>
      </div>
    </div>
  );
}

function Bloque({
  titulo,
  descripcion,
  tituloClass,
  children,
}: {
  titulo: string;
  descripcion: string;
  tituloClass?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <h3
        className={cn(
          "text-sm leading-5 font-bold text-franja-dark",
          tituloClass,
        )}
      >
        {titulo}
      </h3>
      <p className="text-[13px] leading-5 text-franja-muted">{descripcion}</p>
      <ul className="flex flex-col gap-2.5">{children}</ul>
    </section>
  );
}

function FilaMateria({
  nombre,
  anio,
  detalle,
}: {
  nombre: string;
  anio: number;
  detalle?: string;
}) {
  return (
    <li className="flex flex-col gap-1.5 rounded-[10px] border border-franja-border bg-white p-3.5">
      <div className="flex items-start justify-between gap-2.5 font-bold">
        <span className="min-w-0 flex-1 text-sm leading-5 text-franja-dark">
          {nombre}
        </span>
        <span className="shrink-0 text-xs leading-[18px] text-franja-gold">
          {anio}º año
        </span>
      </div>
      {detalle ? (
        <p className="text-[13px] leading-5 text-franja-muted">{detalle}</p>
      ) : null}
    </li>
  );
}

function materiasRegularizadas(n: number): string {
  return n === 1 ? "1 materia regularizada" : `${n} materias regularizadas`;
}

function detalleReconocenDestino(item: {
  destinoCodigo: string;
  destinoNombre: string;
}): string | undefined {
  const etiqueta = formatMateriaLabel({
    codigo: item.destinoCodigo,
    nombre: item.destinoNombre.trim() || item.destinoCodigo,
  });
  if (!etiqueta) return undefined;
  return `Te reconocen: ${etiqueta}`;
}

export function RecomendacionCard({
  recomendacion,
  planOrigen,
  planDestino,
}: {
  recomendacion: SimuladorRecomendacion;
  planOrigen: SimuladorPlanRef;
  planDestino: SimuladorPlanRef;
}) {
  const { anioDecision } = recomendacion;
  const [ayudaAbierta, setAyudaAbierta] = useState(false);
  const hayIzquierda =
    recomendacion.oportunidadesAntesDeCambiar.length > 0 ||
    recomendacion.sinCursadoOrigen.length > 0 ||
    recomendacion.finalesPendientes > 0;
  const hayBloques = hayIzquierda || recomendacion.calendario.length > 0;
  return (
    <article className="overflow-hidden rounded-xl border border-franja-border bg-white">
      <RecomendacionEncabezado
        recomendacion={recomendacion}
        onAbrirAyuda={() => setAyudaAbierta(true)}
      />
      <RecomendacionAyudaDialog
        open={ayudaAbierta}
        onClose={() => setAyudaAbierta(false)}
      />
      {hayBloques ? (
        <div className="flex flex-col gap-6 py-5 pr-5 pl-[26px] lg:flex-row lg:gap-10 lg:py-7 lg:pr-7 lg:pl-[34px]">
          {hayIzquierda ? (
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              {recomendacion.oportunidadesAntesDeCambiar.length > 0 ? (
                <Bloque
                  titulo={`Antes de cambiarte, en ${anioDecision} todavía podés cursar`}
                  descripcion={`Materias del plan ${planOrigen.anio} que se siguen dictando y suman equivalencia completa al Plan ${planDestino.anio}.`}
                >
                  {recomendacion.oportunidadesAntesDeCambiar.map((item) => (
                    <FilaMateria
                      key={item.codigo}
                      nombre={item.nombre}
                      anio={item.anio}
                      detalle={detalleReconocenDestino(item)}
                    />
                  ))}
                </Bloque>
              ) : null}

              {recomendacion.sinCursadoOrigen.length > 0 ? (
                <Bloque
                  titulo={`Obligatorias pendientes que en ${anioDecision} ya no se dictan`}
                  descripcion="Materias obligatorias de tu plan actual que te faltan cursar y cuyo año dejó de dictarse."
                  tituloClass="text-franja-error"
                >
                  {recomendacion.sinCursadoOrigen.map((item) => (
                    <FilaMateria
                      key={item.codigo}
                      nombre={item.nombre}
                      anio={item.anio}
                    />
                  ))}
                </Bloque>
              ) : null}

              {recomendacion.finalesPendientes > 0 ? (
                <div className="flex items-center gap-3 rounded-[10px] bg-franja-rose p-3.5">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-franja-morada text-sm leading-5 font-bold text-white"
                  >
                    {recomendacion.finalesPendientes}
                  </span>
                  <p className="min-w-0 flex-1 text-[13px] leading-5 text-franja-dark">
                    <strong className="font-bold">
                      Tenés{" "}
                      {materiasRegularizadas(recomendacion.finalesPendientes)}
                    </strong>
                    . Podés rendirlas por final mientras la regularidad esté
                    vigente.
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
          <CalendarioPlanes
            calendario={recomendacion.calendario}
            anioDecision={anioDecision}
            planOrigen={planOrigen}
            planDestino={planDestino}
          />
        </div>
      ) : null}
    </article>
  );
}
