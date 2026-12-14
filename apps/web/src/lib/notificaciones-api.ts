import type {
  NotificacionesListResponse,
  NotificacionesNoLeidasResponse,
} from "../types/notificaciones";
import { apiFetch, readApiError } from "./api";

function isNotificacionesListResponse(
  data: unknown,
): data is NotificacionesListResponse {
  if (!data || typeof data !== "object") return false;
  const record = data as Record<string, unknown>;
  return Array.isArray(record.items) && typeof record.noLeidas === "number";
}

function isNotificacionesNoLeidasResponse(
  data: unknown,
): data is NotificacionesNoLeidasResponse {
  if (!data || typeof data !== "object") return false;
  return typeof (data as Record<string, unknown>).noLeidas === "number";
}

export async function fetchNotificacionesNoLeidas(): Promise<NotificacionesNoLeidasResponse> {
  const response = await apiFetch("/me/notificaciones/no-leidas");
  if (!response.ok) {
    throw await readApiError(response);
  }
  const data: unknown = await response.json();
  if (!isNotificacionesNoLeidasResponse(data)) {
    throw new Error("Respuesta de notificaciones inválida");
  }
  return data;
}

export async function fetchNotificaciones(
  cursor?: string,
): Promise<NotificacionesListResponse> {
  const qs = cursor ? `?${new URLSearchParams({ cursor }).toString()}` : "";
  const response = await apiFetch(`/me/notificaciones${qs}`);
  if (!response.ok) {
    throw await readApiError(response);
  }
  const data: unknown = await response.json();
  if (!isNotificacionesListResponse(data)) {
    throw new Error("Respuesta de notificaciones inválida");
  }
  return data;
}

export async function markNotificacionesVistas(): Promise<void> {
  const response = await apiFetch("/me/notificaciones/vistas", {
    method: "POST",
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
}
