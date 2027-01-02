import { describe, expect, it } from "vitest";
import {
  CATEGORIAS_EVENTO,
  categoriaEvento,
  estiloChipCategoria,
} from "./categorias";

const IDS_EN_ORDEN = [
  "evento",
  "receso",
  "inscripcion-cursada",
  "cursada",
  "examen-inscripcion-1",
  "examen-desarrollo-1",
  "examen-inscripcion-2",
  "examen-desarrollo-2",
  "examen-inscripcion-3",
  "examen-desarrollo-3",
  "turno-especial-inscripcion",
  "turno-especial-desarrollo",
  "mesa-especial-inscripcion",
  "mesa-especial-desarrollo",
  "feriado-nacional",
  "feriado-nacional-trasladable",
  "feriado-provincial-corrientes",
  "feriado-provincial-chaco",
];

describe("CATEGORIAS_EVENTO", () => {
  it("trae el catálogo completo, con cada id una sola vez y en orden", () => {
    expect(CATEGORIAS_EVENTO.map((categoria) => categoria.id)).toEqual(
      IDS_EN_ORDEN,
    );
    expect(new Set(CATEGORIAS_EVENTO.map((c) => c.id)).size).toBe(
      CATEGORIAS_EVENTO.length,
    );
  });

  it("cada categoría tiene label, color y estilo", () => {
    for (const categoria of CATEGORIAS_EVENTO) {
      expect(categoria.label.length).toBeGreaterThan(0);
      expect(categoria.color).toMatch(/^#[0-9a-f]{6}$/);
      expect(["solido", "borde"]).toContain(categoria.estilo);
    }
  });
});

describe("categoriaEvento", () => {
  it("devuelve la categoría del id", () => {
    expect(categoriaEvento("examen-desarrollo-1").label).toBe(
      "Exámenes 1ª época",
    );
    expect(categoriaEvento("feriado-provincial-chaco").color).toBe("#c0237b");
  });

  it("un id desconocido cae en evento", () => {
    const fallback = categoriaEvento("categoria-inexistente");
    expect(fallback.id).toBe("evento");
    expect(fallback.label).toBe("Evento");
    expect(fallback.color).toBe("#79082e");
  });
});

describe("estiloChipCategoria", () => {
  it("evento se pinta relleno con su color y texto claro", () => {
    expect(estiloChipCategoria("evento")).toEqual({
      backgroundColor: "#79082e",
      borderColor: "#79082e",
      color: "#ffffff",
    });
  });

  it("cursada se pinta con fondo blanco y borde del color", () => {
    expect(estiloChipCategoria("cursada")).toEqual({
      backgroundColor: "#ffffff",
      borderColor: "#79082e",
      color: "#79082e",
    });
  });
});
