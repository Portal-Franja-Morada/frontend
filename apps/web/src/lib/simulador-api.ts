import type { SimuladorQuery, SimuladorResponse } from "../types/simulador";
import { apiFetch, readApiError } from "./api";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSimuladorResponse(data: unknown): data is SimuladorResponse {
  if (!isRecord(data)) return false;
  return (
    isRecord(data.planOrigen) &&
    isRecord(data.planDestino) &&
    Array.isArray(data.reconocidas) &&
    Array.isArray(data.parciales) &&
    Array.isArray(data.sinReconocer) &&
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
  if (!isSimuladorResponse(data)) {
    throw new Error("Respuesta del simulador inválida");
  }
  return data;
}
