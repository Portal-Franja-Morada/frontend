import type { SimuladorQuery, SimuladorResponse } from "../types/simulador";
import { apiFetch, readApiError } from "./api";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isOrigenDetalle(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.codigo === "string" &&
    typeof value.nombre === "string"
  );
}

function isOrigenDetalleList(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => isOrigenDetalle(item))
  );
}

function isReconocida(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    typeof value.codigo === "string" &&
    typeof value.nombre === "string" &&
    Array.isArray(value.origenes) &&
    value.origenes.every((c) => typeof c === "string") &&
    value.origenes.length > 0 &&
    (value.origenesDetalle === undefined ||
      isOrigenDetalleList(value.origenesDetalle)) &&
    typeof value.pendienteConfirmacion === "boolean"
  );
}

function isParcial(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    typeof value.codigo === "string" &&
    typeof value.nombre === "string" &&
    Array.isArray(value.origenes) &&
    value.origenes.every((c) => typeof c === "string") &&
    value.origenes.length > 0 &&
    (value.origenesDetalle === undefined ||
      isOrigenDetalleList(value.origenesDetalle)) &&
    (value.motivo === "parcial" || value.motivo === "taller") &&
    Array.isArray(value.faltantes) &&
    value.faltantes.every((c) => typeof c === "string") &&
    Array.isArray(value.faltantesDetalle) &&
    value.faltantesDetalle.every((item) => isOrigenDetalle(item)) &&
    typeof value.pendienteConfirmacion === "boolean"
  );
}

function isSinReconocer(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.codigo === "string" &&
    typeof value.nombre === "string"
  );
}

function isSimuladorResponse(data: unknown): data is SimuladorResponse {
  if (!isRecord(data)) return false;
  return (
    isRecord(data.planOrigen) &&
    isRecord(data.planDestino) &&
    Array.isArray(data.reconocidas) &&
    data.reconocidas.every((item) => isReconocida(item)) &&
    Array.isArray(data.parciales) &&
    data.parciales.every((item) => isParcial(item)) &&
    Array.isArray(data.sinReconocer) &&
    data.sinReconocer.every((item) => isSinReconocer(item)) &&
    isRecord(data.avanceOrigen) &&
    isRecord(data.avanceDestino) &&
    isRecord(data.recomendacion) &&
    Array.isArray(data.recomendacion.calendario) &&
    typeof data.disclaimer === "string"
  );
}

export async function fetchSimulador(
  query: SimuladorQuery = {},
  signal?: AbortSignal,
): Promise<SimuladorResponse> {
  const params = new URLSearchParams();
  if (query.carrera) params.set("carrera", query.carrera);
  if (query.anio !== undefined) params.set("anio", String(query.anio));
  if (query.mes !== undefined) params.set("mes", String(query.mes));
  const qs = params.toString();
  const response = await apiFetch(`/me/simulador${qs ? `?${qs}` : ""}`, {
    signal,
  });
  if (!response.ok) throw await readApiError(response);
  const data: unknown = await response.json();
  return parseSimuladorResponse(data);
}

/** Valida la respuesta de GET /me/simulador (origenesDetalle opcional). */
export function parseSimuladorResponse(data: unknown): SimuladorResponse {
  if (!isSimuladorResponse(data)) {
    throw new Error("Respuesta del simulador inválida");
  }
  return data;
}
