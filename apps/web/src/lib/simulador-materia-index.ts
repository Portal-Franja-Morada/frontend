import {
  buildMateriaNombreIndex,
  type MateriaNombreIndex,
} from "@franja/ui/lib/materia-label";
import type { SimuladorResponse } from "../types/simulador";

/** Índice código → nombre a partir de todo lo que trae GET /me/simulador. */
export function buildSimuladorMateriaNombreIndex(
  data: SimuladorResponse,
): MateriaNombreIndex {
  const pairs: Array<{ codigo: string; nombre: string }> = [];

  for (const m of data.reconocidas) {
    pairs.push({ codigo: m.codigo, nombre: m.nombre });
  }
  for (const m of data.parciales) {
    pairs.push({ codigo: m.codigo, nombre: m.nombre });
    for (const f of m.faltantesDetalle) {
      pairs.push(f);
    }
  }
  for (const m of data.sinReconocer) {
    pairs.push(m);
  }
  for (const m of data.recomendacion.oportunidadesAntesDeCambiar) {
    pairs.push({ codigo: m.codigo, nombre: m.nombre });
    pairs.push({ codigo: m.destinoCodigo, nombre: m.destinoNombre });
  }
  for (const m of data.recomendacion.sinCursadoOrigen) {
    pairs.push({ codigo: m.codigo, nombre: m.nombre });
  }

  return buildMateriaNombreIndex(pairs);
}
