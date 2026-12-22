import type { MateriaNombreIndex } from "@franja/ui/lib/materia-label";
import { cn } from "@franja/ui/lib/utils";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { useVistaAnterior } from "../../hooks/use-vista-anterior";
import {
  cambiosDeListado,
  textoDeCambios,
  type CambiosDeListado,
} from "../../lib/simulador-cambios";
import { prefiereMovimientoReducido } from "../../lib/motion";
import { buildSimuladorMateriaNombreIndex } from "../../lib/simulador-materia-index";
import {
  formatOrigenesLineLabel,
  simuladorNecesitaIndiceOrigenes,
} from "../../lib/simulador-origenes-display";
import type {
  SimuladorMateriaParcial,
  SimuladorMateriaReconocida,
  SimuladorMateriaSinReconocer,
  SimuladorResponse,
} from "../../types/simulador";
const ENTRE_FILAS_MS = 40;
// En listas largas, desde acá las filas entran juntas.
const MAXIMO_ESCALONES = 10;

type BadgeTipo = "completa" | "parcial" | "taller";

const BADGE: Record<BadgeTipo, { texto: string; clase: string }> = {
  completa: {
    texto: "EQUIVALENCIA COMPLETA",
    clase: "bg-[#edf6f0] text-[#246448]",
  },
  parcial: {
    texto: "EQUIVALENCIA PARCIAL",
    clase: "border-[1.5px] border-franja-gold bg-white text-franja-dark",
  },
  taller: {
    texto: "REQUIERE TALLER",
    clase: "bg-franja-rose text-franja-morada",
  },
};

function Badge({ tipo }: { tipo: BadgeTipo }) {
  const { texto, clase } = BADGE[tipo];
  return (
    <span
      className={cn(
        "rounded-[20px] px-2.5 py-[5px] text-xs leading-[18px] font-bold whitespace-nowrap",
        clase,
      )}
    >
      {texto}
    </span>
  );
}

function BadgePendiente() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[20px] border border-dashed border-franja-muted bg-franja-surface px-2.5 py-[5px] text-xs leading-[18px] font-bold whitespace-nowrap text-franja-muted">
      <img src="/simulador/icono-circulo.svg" alt="" width={6} height={6} />
      PENDIENTE DE CONFIRMACIÓN
    </span>
  );
}

function FilaDeMateria({
  nombre,
  origenesLabel,
  aviso,
  avisoClase,
  badge,
  pendiente = false,
  nueva = false,
  codigosDeOrigen,
}: {
  nombre: string;
  origenesLabel?: string;
  aviso?: string;
  avisoClase?: string;
  badge?: BadgeTipo;
  pendiente?: boolean;
  nueva?: boolean;
  codigosDeOrigen?: string[];
}) {
  // Si no hay nombre, la etiqueta ya es el código: no se repite.
  const codigos = codigosDeOrigen?.join(" · ");
  const origen =
    codigos && codigos !== origenesLabel
      ? `Origen: ${origenesLabel} (${codigos})`
      : `Origen: ${origenesLabel}`;
  return (
    <li
      className={cn(
        "flex flex-col gap-2 rounded-[10px] border p-3.5 transition-colors duration-(--motion-slow)",
        nueva
          ? "border-franja-gold bg-franja-gold/15"
          : "border-franja-border bg-white",
      )}
    >
      <p className="text-sm leading-5 font-bold text-franja-dark">{nombre}</p>
      {origenesLabel ? (
        <p className="text-xs leading-[18px] text-franja-muted">{origen}</p>
      ) : null}
      {aviso ? (
        <p className={cn("text-[13px] leading-5", avisoClase)}>{aviso}</p>
      ) : null}
      {badge || pendiente ? (
        <div className="flex flex-wrap gap-1.5">
          {badge ? <Badge tipo={badge} /> : null}
          {pendiente ? <BadgePendiente /> : null}
        </div>
      ) : null}
    </li>
  );
}

function Listado({
  titulo,
  cantidad,
  descripcion,
  cambios,
  pie,
  abiertoAlInicio = false,
  children,
}: {
  titulo: string;
  cantidad: number;
  descripcion: string;
  cambios: CambiosDeListado;
  pie?: React.ReactNode;
  abiertoAlInicio?: boolean;
  children: React.ReactNode;
}) {
  const [abierto, setAbierto] = useState(abiertoAlInicio);
  const panelId = useId();
  const resumen = textoDeCambios(cambios);
  const listaRef = useRef<HTMLUListElement>(null);
  // Solo al desplegar a mano: lo que ya arranca abierto no se anima.
  const desplegado = useRef(false);

  useLayoutEffect(() => {
    if (!abierto || !desplegado.current || prefiereMovimientoReducido()) return;
    const animaciones = Array.from(
      listaRef.current?.children ?? [],
      (fila, i) =>
        fila.animate(
          [
            { opacity: 0, transform: "translateY(8px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 200,
            delay: Math.min(i, MAXIMO_ESCALONES) * ENTRE_FILAS_MS,
            easing: "ease-out",
            fill: "backwards",
          },
        ),
    );
    return () => animaciones.forEach((animacion) => animacion.cancel());
  }, [abierto]);
  return (
    <section className="flex min-w-0 flex-1 flex-col gap-3 rounded-xl border border-franja-border bg-white p-4 lg:p-5">
      <h3 className="text-sm leading-5 font-bold text-franja-dark">
        <button
          type="button"
          aria-expanded={abierto}
          aria-controls={panelId}
          onClick={() => {
            desplegado.current = true;
            setAbierto((valor) => !valor);
          }}
          className="flex min-h-11 w-full items-center gap-2 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-franja-morada"
        >
          <span>{titulo}</span>
          <span className="rounded-xl bg-franja-morada px-[9px] py-[3px] text-xs leading-[18px] font-bold text-white">
            {cantidad}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "ml-auto text-franja-morada transition-transform duration-(--motion-base) ease-(--ease-franja-out)",
              abierto && "rotate-180",
            )}
          >
            ▾
          </span>
        </button>
      </h3>
      {/* El resumen se superpone a la descripción para no correr nada. */}
      <div className="relative">
        <p
          className={cn(
            "text-[13px] leading-5 text-franja-muted",
            resumen && "invisible",
          )}
        >
          {descripcion}
        </p>
        <p
          role="status"
          className="absolute inset-x-0 top-0 text-[13px] leading-5 font-bold text-franja-morada"
        >
          {resumen}
        </p>
      </div>
      <div
        id={panelId}
        inert={!abierto}
        className={cn(
          "grid transition-[grid-template-rows,margin] duration-(--motion-slow) ease-(--ease-franja-out)",
          // Cerrado, se compensa el gap de la sección.
          abierto ? "grid-rows-[1fr]" : "-mt-3 grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {cantidad > 0 ? (
            <ul ref={listaRef} className="flex flex-col gap-3">
              {children}
            </ul>
          ) : (
            <p className="rounded-[10px] bg-franja-surface p-3.5 text-[13px] leading-5 text-franja-muted">
              No hay materias en esta categoría.
            </p>
          )}
        </div>
      </div>
      {pie}
    </section>
  );
}

function filaReconocida(
  m: SimuladorMateriaReconocida,
  index: MateriaNombreIndex | undefined,
  nueva: boolean,
) {
  return (
    <FilaDeMateria
      key={m.codigo}
      nombre={m.nombre}
      origenesLabel={formatOrigenesLineLabel(
        m.origenes,
        m.origenesDetalle,
        index,
      )}
      badge="completa"
      codigosDeOrigen={m.origenes}
      nueva={nueva}
      pendiente={m.pendienteConfirmacion}
    />
  );
}

function avisoTaller(m: SimuladorMateriaParcial): string | undefined {
  const faltantes =
    m.faltantesDetalle.length > 0
      ? m.faltantesDetalle.map((item) => item.nombre)
      : m.faltantes;
  if (faltantes.length === 0) return undefined;
  if (faltantes.length === 1) {
    return `Te falta el taller de ${faltantes[0]}`;
  }
  return `Te falta el taller de ${faltantes.join(" · ")}`;
}

function filaParcial(
  m: SimuladorMateriaParcial,
  index: MateriaNombreIndex | undefined,
  nueva: boolean,
) {
  const taller = m.motivo === "taller";
  return (
    <FilaDeMateria
      key={m.codigo}
      nombre={m.nombre}
      origenesLabel={formatOrigenesLineLabel(
        m.origenes,
        m.origenesDetalle,
        index,
      )}
      aviso={
        taller
          ? avisoTaller(m)
          : "Requiere un complemento que define la facultad."
      }
      avisoClase={taller ? "text-franja-morada" : "text-franja-dark"}
      badge={taller ? "taller" : "parcial"}
      nueva={nueva}
      pendiente={m.pendienteConfirmacion}
    />
  );
}

function filaSinReconocer(m: SimuladorMateriaSinReconocer, nueva: boolean) {
  return <FilaDeMateria key={m.codigo} nombre={m.nombre} nueva={nueva} />;
}

export function ListadosMaterias({ data }: { data: SimuladorResponse }) {
  const planDestino = data.planDestino.anio;
  const materiaIndex = simuladorNecesitaIndiceOrigenes(data)
    ? buildSimuladorMateriaNombreIndex(data)
    : undefined;
  const anterior = useVistaAnterior(data, 2000);
  const cambios = {
    reconocidas: cambiosDeListado(data.reconocidas, anterior?.reconocidas),
    parciales: cambiosDeListado(data.parciales, anterior?.parciales),
    sinReconocer: cambiosDeListado(data.sinReconocer, anterior?.sinReconocer),
  };
  return (
    <section
      aria-labelledby="simulador-listados-titulo"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <h2
          id="simulador-listados-titulo"
          className="text-xl leading-7 font-bold text-franja-dark"
        >
          Materias del Plan {planDestino}
        </h2>
        <p className="text-[13px] leading-5 text-franja-muted">
          Cada materia aparece en un solo grupo.
        </p>
      </div>
      <div className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-start lg:gap-5">
        <Listado
          titulo="Reconocidas"
          abiertoAlInicio
          cantidad={data.reconocidas.length}
          cambios={cambios.reconocidas}
          descripcion="Ya cubiertas con materias aprobadas de tu plan actual."
        >
          {data.reconocidas.map((m) =>
            filaReconocida(
              m,
              materiaIndex,
              cambios.reconocidas.nuevas.has(m.codigo),
            ),
          )}
        </Listado>
        <Listado
          titulo="Parciales y con taller"
          cantidad={data.parciales.length}
          cambios={cambios.parciales}
          descripcion="Necesitan un taller o un complemento que define la facultad."
        >
          {data.parciales.map((m) =>
            filaParcial(
              m,
              materiaIndex,
              cambios.parciales.nuevas.has(m.codigo),
            ),
          )}
        </Listado>
        <Listado
          titulo="Sin reconocer"
          cantidad={data.sinReconocer.length}
          cambios={cambios.sinReconocer}
          descripcion={`Te quedarían por cursar en el Plan ${planDestino}.`}
        >
          {data.sinReconocer.map((m) =>
            filaSinReconocer(m, cambios.sinReconocer.nuevas.has(m.codigo)),
          )}
        </Listado>
      </div>
    </section>
  );
}
