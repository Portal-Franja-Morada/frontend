import { describe, expect, it } from "vitest";
import { cambiosDeListado, textoDeCambios } from "./simulador-cambios";

const lista = (...codigos: string[]) => codigos.map((codigo) => ({ codigo }));

describe("cambiosDeListado", () => {
  it("separa las materias nuevas de las que salen", () => {
    const cambios = cambiosDeListado(lista("A", "C", "D"), lista("A", "B"));
    expect([...cambios.nuevas]).toEqual(["C", "D"]);
    expect(textoDeCambios(cambios)).toBe("2 nuevas, 1 que sale");
  });

  it("no marca nada sin vista anterior o sin cambios", () => {
    expect(textoDeCambios(cambiosDeListado(lista("A"), undefined))).toBe("");
    expect(textoDeCambios(cambiosDeListado(lista("A"), lista("A")))).toBe("");
  });
});
