import { describe, expect, it } from "vitest";
import { isPostFormDirty } from "./post-form-dirty";
import type { PostFormFields } from "./post-form-dirty";

const empty: PostFormFields = {
  titulo: "",
  cuerpo: "",
  imagenUrl: null,
  imagenPublicId: null,
};

describe("isPostFormDirty", () => {
  it("un formulario igual al inicial no está sucio", () => {
    expect(isPostFormDirty({ ...empty }, empty)).toBe(false);
  });

  it("un título o cuerpo escrito en una novedad nueva está sucio", () => {
    expect(isPostFormDirty({ ...empty, titulo: "Hola" }, empty)).toBe(true);
    expect(isPostFormDirty({ ...empty, cuerpo: "Texto" }, empty)).toBe(true);
  });

  it("solo espacios o saltos de línea cuenta como vacío", () => {
    expect(isPostFormDirty({ ...empty, titulo: "   " }, empty)).toBe(false);
    expect(isPostFormDirty({ ...empty, cuerpo: " \n\t " }, empty)).toBe(false);
  });

  it("compara contra lo que devolvió el servidor en una edición", () => {
    const server: PostFormFields = {
      titulo: "Titulo",
      cuerpo: "Cuerpo",
      imagenUrl: "https://x/y.png",
      imagenPublicId: "y",
    };
    expect(isPostFormDirty({ ...server }, server)).toBe(false);
    expect(isPostFormDirty({ ...server, titulo: "Titulo 2" }, server)).toBe(
      true,
    );
    expect(isPostFormDirty({ ...server, cuerpo: "" }, server)).toBe(true);
    expect(isPostFormDirty({ ...server, imagenUrl: null }, server)).toBe(true);
    expect(isPostFormDirty({ ...server, imagenPublicId: "z" }, server)).toBe(
      true,
    );
  });

  it("agregar un espacio al final de un texto con contenido es un cambio", () => {
    const server = { ...empty, titulo: "Titulo" };
    expect(isPostFormDirty({ ...server, titulo: "Titulo " }, server)).toBe(
      true,
    );
  });

  it("imagen vacía y null son lo mismo", () => {
    expect(isPostFormDirty({ ...empty, imagenUrl: "" }, empty)).toBe(false);
  });
});
