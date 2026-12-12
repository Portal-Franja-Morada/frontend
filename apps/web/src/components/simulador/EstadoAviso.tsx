import { cn } from "@franja/ui/lib/utils";
import { Link } from "react-router-dom";
import type { SimuladorEstadoAviso } from "../../lib/simulador-estados";

const ICONO: Record<"accion" | "informativo", { src: string; fondo: string }> =
  {
    accion: { src: "/simulador/icono-subir.svg", fondo: "bg-franja-morada" },
    informativo: { src: "/simulador/icono-aviso.svg", fondo: "bg-franja-gold" },
  };

export function EstadoAviso({
  estado,
  onRetry,
}: {
  estado: SimuladorEstadoAviso;
  onRetry: () => void;
}) {
  const icono = estado.tipo === "error" ? null : ICONO[estado.tipo];
  return (
    <div
      role={estado.tipo === "error" ? "alert" : "status"}
      className="flex w-full flex-col items-start gap-3.5 rounded-xl border border-franja-border bg-white p-6 lg:max-w-[560px]"
    >
      {icono ? (
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full",
            icono.fondo,
          )}
        >
          <img src={icono.src} alt="" width={22} height={22} />
        </span>
      ) : null}
      <p
        className={cn(
          "text-xl leading-7 font-bold",
          estado.tipo === "accion" && "text-franja-morada",
          estado.tipo === "informativo" && "text-franja-dark",
          estado.tipo === "error" && "text-franja-error",
        )}
      >
        {estado.mensaje}
      </p>
      {estado.tipo === "accion" ? (
        <Link
          to="/importar-siu"
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-franja-morada px-5 py-3.5 text-sm leading-5 font-bold text-white"
        >
          Ir a subir el PDF del SIU
        </Link>
      ) : null}
      {estado.tipo === "error" ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-12 items-center justify-center rounded-lg border border-franja-border bg-white px-5 py-3.5 text-sm leading-5 font-bold text-franja-morada"
        >
          Reintentar
        </button>
      ) : null}
    </div>
  );
}
