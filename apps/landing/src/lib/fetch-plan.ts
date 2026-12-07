import type { PlanDetalle } from "../types/curriculum";
import { FETCH_TIMEOUT_MS } from "./constants";
import {
  RequestCancelledError,
  isRequestCancelled,
  mergeAbortSignals,
} from "./request-abort";

export { isRequestCancelled };

function isPlanDetalle(data: unknown): data is PlanDetalle {
  if (!data || typeof data !== "object") return false;
  const record = data as Record<string, unknown>;
  return (
    typeof record.carrera === "string" &&
    typeof record.anio_plan === "number" &&
    Array.isArray(record.materias)
  );
}

export class PlanNotFoundError extends Error {
  constructor() {
    super("Plan no encontrado");
    this.name = "PlanNotFoundError";
  }
}

export async function fetchPublicPlan(
  baseUrl: string,
  carrera: string,
  anio: number,
  callerSignal?: AbortSignal,
): Promise<PlanDetalle> {
  const timeoutController = new AbortController();
  const timeout = setTimeout(() => timeoutController.abort(), FETCH_TIMEOUT_MS);
  const { signal, cleanup } = mergeAbortSignals(
    callerSignal
      ? [timeoutController.signal, callerSignal]
      : [timeoutController.signal],
  );

  try {
    const response = await fetch(`${baseUrl}/public/plans/${carrera}/${anio}`, {
      signal,
      headers: { Accept: "application/json" },
    });

    if (response.status === 404) {
      throw new PlanNotFoundError();
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!isPlanDetalle(data)) {
      throw new Error("Respuesta inválida");
    }

    return data;
  } catch (error) {
    if (callerSignal?.aborted) {
      throw new RequestCancelledError();
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    cleanup();
  }
}
