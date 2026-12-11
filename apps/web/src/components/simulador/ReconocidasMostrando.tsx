import type { SimuladorResponse } from "../../types/simulador";

// ─────────────────────────────────────────────────────────────────────────────
// PLACEHOLDER · A CONFIRMAR CON ADRIEL (no cambiar la lógica sin su respuesta).
//
// Figma muestra el título "Reconocidas" con un contador y, debajo de la lista,
// "Mostrando X de Y". Los nodos están marcados "A CONFIRMAR":
//   - total (contador y "de Y")   = avanceDestino.materias.aprobadas
//   - mostradas ("Mostrando X")   = reconocidas.length
// Preguntas abiertas para el backend:
//   1. ¿`reconocidas` viene paginado/truncado, o siempre completo?
//   2. ¿`avanceDestino.materias.aprobadas` es el total correcto de reconocidas?
// Todo lo que depende de esas respuestas está en este archivo: al resolverlas
// se cambia solo esto (o se borra, si la lista viene completa).
// ─────────────────────────────────────────────────────────────────────────────

/** PLACEHOLDER: total de reconocidas según Figma (A CONFIRMAR). */
export function totalReconocidas(data: SimuladorResponse): number {
  return data.avanceDestino.materias.aprobadas;
}

/**
 * PLACEHOLDER: pie "Mostrando X de Y" como en Figma (A CONFIRMAR). Se oculta
 * cuando X es igual a Y, porque "5 de 5" no aporta.
 */
export function ReconocidasMostrando({
  mostradas,
  total,
}: {
  mostradas: number;
  total: number;
}) {
  if (mostradas === total) {
    return null;
  }
  return (
    <p className="text-[13px] leading-5 text-franja-muted">
      Mostrando {mostradas} de {total}
    </p>
  );
}
