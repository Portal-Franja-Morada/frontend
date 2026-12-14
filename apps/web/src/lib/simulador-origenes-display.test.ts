import { buildMateriaNombreIndex } from "@franja/ui/lib/materia-label";
import { describe, expect, it } from "vitest";
import { formatOrigenesLineLabel } from "./simulador-origenes-display";

describe("formatOrigenesLineLabel", () => {
  it("con origenesDetalle muestra los nombres en orden (1:1)", () => {
    expect(
      formatOrigenesLineLabel(
        ["P18-06"],
        [{ codigo: "P18-06", nombre: "Fundamentos de Economía" }],
        undefined,
      ),
    ).toBe("Fundamentos de Economía");
  });

  it("con origenesDetalle muestra los nombres en orden (2:1)", () => {
    expect(
      formatOrigenesLineLabel(
        ["P18-01", "P18-02"],
        [
          { codigo: "P18-01", nombre: "Álgebra y Geometría Analítica" },
          { codigo: "P18-02", nombre: "Cálculo Diferencial e Integral" },
        ],
        undefined,
      ),
    ).toBe("Álgebra y Geometría Analítica · Cálculo Diferencial e Integral");
  });

  it("sin origenesDetalle usa el índice heurístico", () => {
    const index = buildMateriaNombreIndex([
      { codigo: "P18-06", nombre: "Fundamentos de Economía" },
    ]);
    expect(formatOrigenesLineLabel(["P18-06"], undefined, index)).toBe(
      "Fundamentos de Economía",
    );
  });

  it("sin origenesDetalle ni índice cae al código", () => {
    expect(formatOrigenesLineLabel(["P18-06"], undefined, undefined)).toBe(
      "P18-06",
    );
  });

  it("si nombre === codigo muestra el código", () => {
    expect(
      formatOrigenesLineLabel(
        ["DESCONOCIDO"],
        [{ codigo: "DESCONOCIDO", nombre: "DESCONOCIDO" }],
        undefined,
      ),
    ).toBe("DESCONOCIDO");
  });
});
