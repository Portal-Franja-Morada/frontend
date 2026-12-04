import { cn } from "@franja/ui/lib/utils";
import type { ReporteEstado } from "../types/reportes";

const labels: Record<ReporteEstado, string> = {
  nuevo: "Nuevo",
  resuelto: "Resuelto",
};

type ReporteEstadoBadgeProps = {
  estado: ReporteEstado;
};

export function ReporteEstadoBadge({ estado }: ReporteEstadoBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2.5 py-1 text-xs font-bold",
        estado === "resuelto"
          ? "bg-[#e8f3ed] text-[#246448]"
          : "bg-franja-rose text-franja-morada",
      )}
    >
      {labels[estado]}
    </span>
  );
}
