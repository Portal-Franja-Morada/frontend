import type { SimuladorResponse } from "../../types/simulador";

const recomendacionBase: SimuladorResponse["recomendacion"] = {
  tipo: "esperar",
  titulo: "Esperá",
  motivo: "Motivo de prueba",
  anioEvaluado: 2027,
  mesEvaluado: 2,
  anioDecision: 2027,
  finalesPendientes: 0,
  sinCursadoOrigen: [],
  oportunidadesAntesDeCambiar: [],
  calendario: [],
};

export function simuladorResponse(
  overrides: Partial<SimuladorResponse> = {},
): SimuladorResponse {
  return {
    planOrigen: { carrera: "contador", anio: 2015 },
    planDestino: { carrera: "contador", anio: 2026 },
    reconocidas: [],
    parciales: [],
    sinReconocer: [],
    avanceOrigen: {
      materias: { aprobadas: 10, total: 30, porcentaje: 33.3 },
      creditos: { aprobadas: 120, total: 240, porcentaje: 50 },
    },
    avanceDestino: {
      materias: { aprobadas: 1, total: 30, porcentaje: 3.3 },
      creditos: null,
    },
    recomendacion: recomendacionBase,
    disclaimer: "Disclaimer de prueba",
    ...overrides,
  };
}
