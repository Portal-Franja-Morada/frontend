import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import {
  describeSaveFailure,
  EVENT_SAVE_FIELDS,
  POST_SAVE_FIELDS,
} from "./save-error";

describe("describeSaveFailure", () => {
  it("distingue un corte de red", () => {
    const failure = describeSaveFailure(
      new TypeError("Failed to fetch"),
      EVENT_SAVE_FIELDS,
    );
    expect(failure.message).toContain("No pudimos conectarnos");
    expect(failure.fields).toEqual([]);
  });

  it("toma de VALIDATION_ERROR solo qué campos rechazó, sin mostrar el texto de Zod", () => {
    const error = new ApiError(
      400,
      "VALIDATION_ERROR",
      "body.titulo: Too big: expected string to have <=160 characters; body.fin: El fin no puede ser anterior al inicio",
    );
    const failure = describeSaveFailure(error, EVENT_SAVE_FIELDS);
    expect(failure.fields.map((field) => field.id)).toEqual([
      "event-title",
      "event-time-end",
    ]);
    expect(failure.message).toContain("título, hora de fin");
    expect(failure.message).not.toContain("Too big");
  });

  it("no repite el campo cuando dos claves caen en el mismo control", () => {
    const error = new ApiError(
      400,
      "VALIDATION_ERROR",
      "body.resumen: Too big; body.cuerpo: Too big",
    );
    const failure = describeSaveFailure(error, POST_SAVE_FIELDS);
    expect(failure.fields.map((field) => field.id)).toEqual(["post-body"]);
  });

  it("avisa aunque el rechazo no se pueda asociar a un campo", () => {
    const error = new ApiError(
      400,
      "VALIDATION_ERROR",
      "body.galeria: Too big",
    );
    const failure = describeSaveFailure(error, EVENT_SAVE_FIELDS);
    expect(failure.fields).toEqual([]);
    expect(failure.message).toContain("no aceptó los datos");
  });

  it("usa el mensaje de la API en errores con texto propio", () => {
    const error = new ApiError(409, "CONFLICT", "Ya existe un evento igual.");
    expect(describeSaveFailure(error, EVENT_SAVE_FIELDS).message).toBe(
      "Ya existe un evento igual.",
    );
  });

  it("no muestra 'Error interno' del servidor tal cual", () => {
    const error = new ApiError(500, "INTERNAL_ERROR", "Error interno");
    const failure = describeSaveFailure(error, EVENT_SAVE_FIELDS);
    expect(failure.message).toContain("El servidor tuvo un problema");
  });

  it("avisa cuando venció la sesión", () => {
    const error = new ApiError(401, "UNAUTHORIZED", "No autenticado");
    expect(describeSaveFailure(error, EVENT_SAVE_FIELDS).message).toContain(
      "sesión venció",
    );
  });
});
