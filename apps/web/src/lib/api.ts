import { FETCH_TIMEOUT_MS } from "./constants";
import type { ApiErrorBody } from "../types/auth";

export function getApiBaseUrl(): string | null {
  const raw = import.meta.env.VITE_API_URL?.trim();
  if (raw) {
    return raw.replace(/\/$/, "");
  }
  if (import.meta.env.DEV) {
    return "http://localhost:3000";
  }
  return null;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

function isApiErrorBody(data: unknown): data is ApiErrorBody {
  if (!data || typeof data !== "object") {
    return false;
  }
  const record = data as Record<string, unknown>;
  return (
    typeof record.statusCode === "number" &&
    typeof record.code === "string" &&
    typeof record.message === "string"
  );
}

/** Formato real del backend: `{ error: { code, message } }`. */
type NestedApiErrorBody = {
  error: { code: string; message: string };
};

function isNestedApiErrorBody(data: unknown): data is NestedApiErrorBody {
  if (!data || typeof data !== "object") {
    return false;
  }
  const error = (data as Record<string, unknown>).error;
  if (!error || typeof error !== "object") {
    return false;
  }
  const record = error as Record<string, unknown>;
  return typeof record.code === "string" && typeof record.message === "string";
}

export class RequestCancelledError extends Error {
  constructor() {
    super("Solicitud cancelada");
    this.name = "RequestCancelledError";
  }
}

export function isRequestCancelled(error: unknown): boolean {
  return error instanceof RequestCancelledError;
}

function mergeAbortSignals(signals: AbortSignal[]): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  if (typeof AbortSignal.any === "function") {
    return { signal: AbortSignal.any(signals), cleanup: () => undefined };
  }

  const controller = new AbortController();
  const onAbort = () => controller.abort();
  for (const source of signals) {
    if (source.aborted) {
      controller.abort();
      return { signal: controller.signal, cleanup: () => undefined };
    }
    source.addEventListener("abort", onAbort);
  }
  return {
    signal: controller.signal,
    cleanup: () => {
      for (const source of signals) {
        source.removeEventListener("abort", onAbort);
      }
    },
  };
}

export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new Error("VITE_API_URL no está configurada");
  }

  const timeoutController = new AbortController();
  const timeout = setTimeout(() => timeoutController.abort(), FETCH_TIMEOUT_MS);
  const callerSignal = options.signal;
  const { signal, cleanup } = mergeAbortSignals(
    callerSignal
      ? [timeoutController.signal, callerSignal]
      : [timeoutController.signal],
  );

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      signal,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...options.headers,
      },
    });
    return response;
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

export async function readApiError(response: Response): Promise<ApiError> {
  try {
    const data: unknown = await response.json();
    if (isNestedApiErrorBody(data)) {
      return new ApiError(response.status, data.error.code, data.error.message);
    }
    if (isApiErrorBody(data)) {
      return new ApiError(data.statusCode, data.code, data.message);
    }
  } catch {
    // ignore json parse errors
  }
  return new ApiError(response.status, "HTTP_ERROR", `HTTP ${response.status}`);
}

export function isNetworkError(error: unknown): boolean {
  if (isRequestCancelled(error)) {
    return false;
  }
  if (error instanceof DOMException && error.name === "AbortError") {
    return true;
  }
  return error instanceof TypeError;
}
