import { describe, expect, it } from "vitest";
import {
  formatMotivoVerificacion,
  MOTIVO_DESCONOCIDO,
} from "./motivo-verificacion";

describe("formatMotivoVerificacion", () => {
  it("muestra el texto del motivo declara_no_ser", () => {
    expect(formatMotivoVerificacion("declara_no_ser")).toBe(
      "Declaró que no es la persona del padrón",
    );
  });

  it("traduce los motivos conocidos", () => {
    expect(formatMotivoVerificacion("dni_no_en_padron")).toBe(
      "DNI no figura en el padrón",
    );
    expect(formatMotivoVerificacion("nombre_no_coincide")).toBe(
      "Nombre no coincide con el padrón",
    );
  });

  it("usa fallback para motivos desconocidos", () => {
    expect(formatMotivoVerificacion("motivo_futuro")).toBe(MOTIVO_DESCONOCIDO);
  });

  it("muestra guión cuando el motivo es null", () => {
    expect(formatMotivoVerificacion(null)).toBe("—");
  });
});
