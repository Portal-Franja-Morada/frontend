import { describe, expect, it } from "vitest";
import { simuladorResponse } from "../components/simulador/simulador-fixtures";
import { buildSimuladorMateriaNombreIndex } from "./simulador-materia-index";

describe("buildSimuladorMateriaNombreIndex", () => {
  it("incluye orígenes, destinos y faltantes del payload", () => {
    const data = simuladorResponse({
      parciales: [
        {
          codigo: "P26-101",
          nombre: "Álgebra",
          origenes: ["P18-01"],
          motivo: "taller",
          faltantes: ["P18-02"],
          faltantesDetalle: [
            { codigo: "P18-02", nombre: "Cálculo Diferencial e Integral" },
          ],
          pendienteConfirmacion: false,
        },
      ],
      recomendacion: {
        ...simuladorResponse().recomendacion,
        oportunidadesAntesDeCambiar: [
          {
            codigo: "P18-06",
            nombre: "Macroeconomía",
            anio: 2,
            destinoCodigo: "P26-106",
            destinoNombre: "Macroeconomía avanzada",
          },
        ],
      },
    });

    const index = buildSimuladorMateriaNombreIndex(data);
    expect(index.get("P18-02")).toBe("Cálculo Diferencial e Integral");
    expect(index.get("P18-06")).toBe("Macroeconomía");
    expect(index.get("P26-106")).toBe("Macroeconomía avanzada");
  });
});
