import { describe, expect, it } from "vitest";
import {
  buildMateriaNombreIndex,
  formatCodigosComoNombres,
  formatMateriaLabel,
  materiaNombreEnLista,
  resolveMateriaDisplayLabel,
} from "./materia-label";

describe("formatMateriaLabel", () => {
  const materia = { codigo: "P26-101", nombre: "Álgebra" };

  it("muestra solo el nombre por defecto", () => {
    expect(formatMateriaLabel(materia)).toBe("Álgebra");
  });

  it("incluye el código cuando showCodigo es true", () => {
    expect(formatMateriaLabel(materia, { showCodigo: true })).toBe(
      "P26-101 · Álgebra",
    );
  });
});

describe("materiaNombreEnLista", () => {
  const materias = [
    { codigo: "A", nombre: "Una" },
    { codigo: "B", nombre: "Dos" },
  ];

  it("resuelve por código", () => {
    expect(materiaNombreEnLista("B", materias)).toBe("Dos");
  });

  it("devuelve null si no existe", () => {
    expect(materiaNombreEnLista("Z", materias)).toBeNull();
  });
});

describe("resolveMateriaDisplayLabel", () => {
  it("devuelve el nombre del índice o el código si falta", () => {
    const index = buildMateriaNombreIndex([
      { codigo: "P18-02", nombre: "Cálculo" },
    ]);
    expect(resolveMateriaDisplayLabel("P18-02", index)).toBe("Cálculo");
    expect(resolveMateriaDisplayLabel("P18-99", index)).toBe("P18-99");
  });
});

describe("formatCodigosComoNombres", () => {
  it("une nombres y usa el código como último recurso", () => {
    const index = buildMateriaNombreIndex([
      { codigo: "P18-01", nombre: "Matemática" },
      { codigo: "P18-02", nombre: "Cálculo" },
    ]);
    expect(
      formatCodigosComoNombres(["P18-02", "P18-99", "P18-01"], index),
    ).toBe("Cálculo · P18-99 · Matemática");
  });
});
