import type { MateriaNombreIndex } from "@franja/ui/lib/materia-label";
import { cn } from "@franja/ui/lib/utils";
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
}: {
  nombre: string;
  origenesLabel?: string;
  aviso?: string;
  avisoClase?: string;
  badge?: BadgeTipo;
  pendiente?: boolean;
}) {
  return (
    <li className="flex flex-col gap-2 rounded-[10px] border border-franja-border bg-white p-3.5">
      <p className="text-sm leading-5 font-bold text-franja-dark">{nombre}</p>
      {origenesLabel ? (
        <p className="text-[13px] leading-5 text-franja-muted">
          Origen: {origenesLabel}
        </p>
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
  pie,
  children,
}: {
  titulo: string;
  cantidad: number;
  descripcion: string;
  pie?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-1 flex-col gap-3 rounded-xl border border-franja-border bg-white p-4 lg:p-5">
      <header className="flex items-center gap-2">
        <h3 className="text-sm leading-5 font-bold whitespace-nowrap text-franja-dark">
          {titulo}
        </h3>
        <span className="rounded-xl bg-franja-morada px-[9px] py-[3px] text-xs leading-[18px] font-bold text-white">
          {cantidad}
        </span>
      </header>
      <p className="text-[13px] leading-5 text-franja-muted">{descripcion}</p>
      <ul className="flex flex-col gap-3">{children}</ul>
      {pie}
    </section>
  );
}

function filaReconocida(
  m: SimuladorMateriaReconocida,
  index: MateriaNombreIndex | undefined,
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
      pendiente={m.pendienteConfirmacion}
    />
  );
}

function filaSinReconocer(m: SimuladorMateriaSinReconocer) {
  return <FilaDeMateria key={m.codigo} nombre={m.nombre} />;
}

export function ListadosMaterias({ data }: { data: SimuladorResponse }) {
  const planDestino = data.planDestino.anio;
  const materiaIndex = simuladorNecesitaIndiceOrigenes(data)
    ? buildSimuladorMateriaNombreIndex(data)
    : undefined;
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
          cantidad={data.reconocidas.length}
          descripcion="Ya cubiertas con materias aprobadas de tu plan actual."
        >
          {data.reconocidas.map((m) => filaReconocida(m, materiaIndex))}
        </Listado>
        <Listado
          titulo="Parciales y con taller"
          cantidad={data.parciales.length}
          descripcion="Necesitan un taller o un complemento que define la facultad."
        >
          {data.parciales.map((m) => filaParcial(m, materiaIndex))}
        </Listado>
        <Listado
          titulo="Sin reconocer"
          cantidad={data.sinReconocer.length}
          descripcion={`Te quedarían por cursar en el Plan ${planDestino}.`}
        >
          {data.sinReconocer.map(filaSinReconocer)}
        </Listado>
      </div>
    </section>
  );
}
