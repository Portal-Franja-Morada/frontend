import { describe, expect, it } from "vitest";
import { parseSimuladorResponse } from "./simulador-api";

const base = {
  planOrigen: { carrera: "contador", anio: 2018 },
  planDestino: { carrera: "contador", anio: 2026 },
  reconocidas: [] as unknown[],
  parciales: [] as unknown[],
  sinReconocer: [],
  avanceOrigen: {
    materias: { aprobadas: 0, total: 1, porcentaje: 0 },
    creditos: null,
  },
  avanceDestino: {
    materias: { aprobadas: 0, total: 1, porcentaje: 0 },
    creditos: null,
  },
  recomendacion: {
    tipo: "esperar",
    titulo: "T",
    motivo: "M",
    anioEvaluado: 2027,
    mesEvaluado: 2,
    anioDecision: 2027,
    finalesPendientes: 0,
    sinCursadoOrigen: [],
    oportunidadesAntesDeCambiar: [],
    calendario: [],
    planViejoVigente: true,
  },
  disclaimer: "Disclaimer",
};

describe("parseSimuladorResponse", () => {
  it("acepta reconocidas sin origenesDetalle (backend anterior)", () => {
    const data = {
      ...base,
      reconocidas: [
        {
          codigo: "P26-103",
          nombre: "Contabilidad I",
          origenes: ["P18-06"],
          pendienteConfirmacion: false,
        },
      ],
    };
    expect(
      parseSimuladorResponse(data).reconocidas[0]?.origenesDetalle,
    ).toBeUndefined();
  });

  it("acepta origenesDetalle cuando viene del backend nuevo", () => {
    const detalle = [{ codigo: "P18-06", nombre: "Fundamentos de Economía" }];
    const data = {
      ...base,
      reconocidas: [
        {
          codigo: "P26-103",
          nombre: "Contabilidad I",
          origenes: ["P18-06"],
          origenesDetalle: detalle,
          pendienteConfirmacion: false,
        },
      ],
    };
    expect(
      parseSimuladorResponse(data).reconocidas[0]?.origenesDetalle,
    ).toEqual(detalle);
  });
});
