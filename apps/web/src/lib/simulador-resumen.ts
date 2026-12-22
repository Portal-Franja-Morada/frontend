import type { SimuladorResponse } from "../types/simulador";
import { simuladorMesLabel } from "./simulador-options";

/** Texto para compartir. Sin datos personales: solo plan, fecha y conteos. */
export function resumenDelSimulador(
  data: SimuladorResponse,
  carrera: string,
): string {
  const { recomendacion } = data;
  return [
    `Simulador de pase de plan · ${carrera}`,
    `Plan ${data.planOrigen.anio} → Plan ${data.planDestino.anio}`,
    `Fecha evaluada: ${simuladorMesLabel(recomendacion.mesEvaluado)} ${recomendacion.anioEvaluado}`,
    `Recomendación: ${recomendacion.titulo}`,
    `Reconocidas: ${data.reconocidas.length} · Parciales y con taller: ${data.parciales.length} · Sin reconocer: ${data.sinReconocer.length}`,
    data.disclaimer,
  ].join("\n");
}
