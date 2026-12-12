import { describe, expect, it } from "vitest";
import {
  FEEDBACK_MENSAJE_MAX,
  feedbackErrorMessage,
  validateFeedbackMensaje,
} from "./report-problem";

describe("validateFeedbackMensaje", () => {
  it("el máximo es el del backend (2000)", () => {
    expect(FEEDBACK_MENSAJE_MAX).toBe(2000);
  });

  it("pide contar qué pasó cuando está vacío o solo tiene espacios", () => {
    expect(validateFeedbackMensaje("")).toBe("Contanos qué pasó.");
    expect(validateFeedbackMensaje("   \n ")).toBe("Contanos qué pasó.");
  });

  it("acepta hasta el máximo, contando el texto recortado", () => {
    expect(
      validateFeedbackMensaje("a".repeat(FEEDBACK_MENSAJE_MAX)),
    ).toBeNull();
    expect(
      validateFeedbackMensaje(` ${"a".repeat(FEEDBACK_MENSAJE_MAX)} `),
    ).toBeNull();
  });

  it("rechaza lo que supera el máximo", () => {
    expect(validateFeedbackMensaje("a".repeat(FEEDBACK_MENSAJE_MAX + 1))).toBe(
      `El mensaje no puede superar ${FEEDBACK_MENSAJE_MAX} caracteres.`,
    );
  });
});

describe("feedbackErrorMessage", () => {
  it("distingue un problema de red", () => {
    expect(feedbackErrorMessage(new TypeError("Failed to fetch"))).toBe(
      "No pudimos conectarnos. Revisá tu conexión y probá de nuevo.",
    );
  });

  it.each([
    { status: 429, code: "OTRO", message: "x" },
    { status: 400, code: "RATE_LIMITED", message: "x" },
  ])("el límite de tasa tiene su propio mensaje", (error) => {
    expect(feedbackErrorMessage(error)).toBe(
      "Enviaste muchos reportes en poco tiempo. Probá de nuevo más tarde.",
    );
  });

  it("usa el mensaje del backend en el resto de los errores de la API", () => {
    expect(
      feedbackErrorMessage({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Dato inválido",
      }),
    ).toBe("Dato inválido");
  });

  it("cae en el genérico si no hay mensaje o el error no es de la API", () => {
    const generico = "No pudimos enviar el reporte. Intentá de nuevo.";
    expect(feedbackErrorMessage({ status: 500, code: "X", message: " " })).toBe(
      generico,
    );
    expect(feedbackErrorMessage(new Error("detalle interno"))).toBe(generico);
    expect(feedbackErrorMessage(undefined)).toBe(generico);
  });
});
