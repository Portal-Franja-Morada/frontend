import {
  formatCodigosComoNombres,
  type MateriaNombreIndex,
} from "@franja/ui/lib/materia-label";
import type { SimuladorMateriaOrigenDetalle } from "../types/simulador";

/** Etiqueta visible de la línea "Origen:" (nombres; código solo si nombre === codigo). */
export function formatOrigenesLineLabel(
  origenes: readonly string[],
  origenesDetalle: readonly SimuladorMateriaOrigenDetalle[] | undefined,
  index: MateriaNombreIndex | undefined,
): string | undefined {
  if (origenes.length === 0) return undefined;

  if (origenesDetalle && origenesDetalle.length > 0) {
    return origenesDetalle.map((item) => item.nombre).join(" · ");
  }

  if (index) {
    const texto = formatCodigosComoNombres(origenes, index);
    return texto.length > 0 ? texto : undefined;
  }

  return origenes.join(" · ");
}

export function simuladorNecesitaIndiceOrigenes(data: {
  reconocidas: Array<{ origenesDetalle?: SimuladorMateriaOrigenDetalle[] }>;
  parciales: Array<{ origenesDetalle?: SimuladorMateriaOrigenDetalle[] }>;
}): boolean {
  return (
    data.reconocidas.some((m) => !m.origenesDetalle?.length) ||
    data.parciales.some((m) => !m.origenesDetalle?.length)
  );
}
