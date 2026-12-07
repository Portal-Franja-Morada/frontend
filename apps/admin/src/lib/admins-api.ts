import type {
  AdminCentroListResponse,
  CambiarRolBody,
  CambiarRolResponse,
  UsuarioBusquedaResponse,
} from "../types/admins";
import { apiFetch, readApiError } from "./api";

function isAdminCentroListResponse(
  data: unknown,
): data is AdminCentroListResponse {
  if (!data || typeof data !== "object") return false;
  const record = data as Record<string, unknown>;
  return typeof record.total === "number" && Array.isArray(record.items);
}

function isUsuarioBusquedaResponse(
  data: unknown,
): data is UsuarioBusquedaResponse {
  if (!data || typeof data !== "object") return false;
  const record = data as Record<string, unknown>;
  return typeof record.total === "number" && Array.isArray(record.items);
}

function isCambiarRolResponse(data: unknown): data is CambiarRolResponse {
  if (!data || typeof data !== "object") return false;
  const record = data as Record<string, unknown>;
  return typeof record.id === "string" && typeof record.email === "string";
}

export async function fetchAdminCentroList(): Promise<AdminCentroListResponse> {
  const response = await apiFetch("/admin/admins");
  if (!response.ok) throw await readApiError(response);
  const data: unknown = await response.json();
  if (!isAdminCentroListResponse(data)) throw new Error("Respuesta inválida");
  return data;
}

export async function buscarUsuariosAdmin(
  q: string,
  signal?: AbortSignal,
): Promise<UsuarioBusquedaResponse> {
  const params = new URLSearchParams({ q: q.trim() });
  const response = await apiFetch(`/admin/usuarios?${params.toString()}`, {
    signal,
  });
  if (!response.ok) throw await readApiError(response);
  const data: unknown = await response.json();
  if (!isUsuarioBusquedaResponse(data)) throw new Error("Respuesta inválida");
  return data;
}

export async function cambiarRolUsuario(
  userId: string,
  body: CambiarRolBody,
): Promise<CambiarRolResponse> {
  const response = await apiFetch(`/admin/usuarios/${userId}/rol`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw await readApiError(response);
  const data: unknown = await response.json();
  if (!isCambiarRolResponse(data)) throw new Error("Respuesta inválida");
  return data;
}
