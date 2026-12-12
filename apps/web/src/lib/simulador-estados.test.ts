import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import {
  estadoDeError,
  MENSAJE_ERROR_FORBIDDEN,
  MENSAJE_ERROR_GENERICO,
} from "./simulador-estados";

describe("estadoDeError", () => {
  it("HISTORIAL_SIN_REGISTROS es un vacío con acción y usa el mensaje del backend", () => {
    const error = new ApiError(422, "HISTORIAL_SIN_REGISTROS", "Mensaje X");
    expect(estadoDeError(error)).toEqual({
      tipo: "accion",
      mensaje: "Mensaje X",
    });
  });

  it.each(["YA_EN_PLAN_2026", "SIN_PLAN_2026"])(
    "%s es informativo y usa el mensaje del backend",
    (code) => {
      const error = new ApiError(422, code, "Mensaje Y");
      expect(estadoDeError(error)).toEqual({
        tipo: "informativo",
        mensaje: "Mensaje Y",
      });
    },
  );

  it("FORBIDDEN usa el mensaje propio del simulador", () => {
    const error = new ApiError(403, "FORBIDDEN", "Mensaje del backend");
    expect(estadoDeError(error)).toEqual({
      tipo: "error",
      mensaje: MENSAJE_ERROR_FORBIDDEN,
    });
  });

  it.each([400, 401, 404, 429])("el %i cae en el error genérico", (status) => {
    const error = new ApiError(status, "OTRO", "No se muestra");
    expect(estadoDeError(error)).toEqual({
      tipo: "error",
      mensaje: MENSAJE_ERROR_GENERICO,
    });
  });

  it("una falla de red también es error genérico", () => {
    expect(estadoDeError(new TypeError("fetch failed")).tipo).toBe("error");
  });
});
