import { ApiError } from "./api";

// Códigos de error de GET /me/simulador que la pantalla trata como estados
// propios (422). El mensaje que muestra cada uno es el `message` del backend,
// tal cual llega.
const CODIGO_HISTORIAL_SIN_REGISTROS = "HISTORIAL_SIN_REGISTROS";
const CODIGOS_INFORMATIVOS = ["YA_EN_PLAN_2026", "SIN_PLAN_2026"];

export type SimuladorEstadoAviso =
  | { tipo: "accion"; mensaje: string }
  | { tipo: "informativo"; mensaje: string }
  | { tipo: "error"; mensaje: string };

// ─────────────────────────────────────────────────────────────────────────────
// PLACEHOLDER · A CAMBIAR CUANDO ADRIEL RESPONDA
//
// Mensaje de error estándar (400, 401, 403, 404, 429 y fallas de red). Figma lo
// marca "PLACEHOLDER · mensaje de error estándar (la spec no lo define)".
// ─────────────────────────────────────────────────────────────────────────────
export const MENSAJE_ERROR_GENERICO =
  "No pudimos cargar el simulador. Probá de nuevo en unos segundos.";

export const MENSAJE_ERROR_FORBIDDEN =
  "Necesitás estar verificado como alumno para usar el simulador";

export function estadoDeError(error: unknown): SimuladorEstadoAviso {
  if (error instanceof ApiError && error.code === "FORBIDDEN") {
    return { tipo: "error", mensaje: MENSAJE_ERROR_FORBIDDEN };
  }
  if (error instanceof ApiError && error.status === 422) {
    if (error.code === CODIGO_HISTORIAL_SIN_REGISTROS) {
      return { tipo: "accion", mensaje: error.message };
    }
    if (CODIGOS_INFORMATIVOS.includes(error.code)) {
      return { tipo: "informativo", mensaje: error.message };
    }
  }
  return { tipo: "error", mensaje: MENSAJE_ERROR_GENERICO };
}
