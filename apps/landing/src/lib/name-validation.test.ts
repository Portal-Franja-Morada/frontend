import { describe, expect, it } from "vitest";
import {
  APELLIDO_REQUIRED_MESSAGE,
  getNameErrors,
  NOMBRE_REQUIRED_MESSAGE,
} from "./name-validation";

const ids = { nombreId: "n", apellidoId: "a" };

describe("getNameErrors", () => {
  it("sin errores si hay nombre y apellido", () => {
    expect(getNameErrors(ids, { nombre: "Ana", apellido: "Pérez" })).toEqual(
      [],
    );
  });

  it("vacío o solo espacios cuenta como faltante, en el orden de pantalla", () => {
    expect(getNameErrors(ids, { nombre: "", apellido: "   " })).toEqual([
      { id: "n", label: "nombre", message: NOMBRE_REQUIRED_MESSAGE },
      { id: "a", label: "apellido", message: APELLIDO_REQUIRED_MESSAGE },
    ]);
  });

  it("solo falta el apellido", () => {
    const errors = getNameErrors(ids, { nombre: "Ana", apellido: "" });
    expect(errors.map((error) => error.id)).toEqual(["a"]);
  });
});
