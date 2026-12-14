import { apiFetch, readApiError } from "./api";

export type PushSuscripcionBody = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

function isVapidResponse(data: unknown): data is { publicKey: string } {
  if (!data || typeof data !== "object") return false;
  return typeof (data as Record<string, unknown>).publicKey === "string";
}

/** Devuelve la clave pública o `null` si push está deshabilitado o la respuesta no es usable. */
export async function fetchVapidPublicKey(): Promise<string | null> {
  try {
    const response = await apiFetch("/push/vapid-public-key");
    if (response.status === 404) return null;
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (!isVapidResponse(data) || data.publicKey.trim().length === 0) {
      return null;
    }
    return data.publicKey;
  } catch {
    return null;
  }
}

export async function savePushSuscripcion(
  body: PushSuscripcionBody,
): Promise<void> {
  const response = await apiFetch("/me/push/suscripciones", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
}

export async function deletePushSuscripcion(endpoint: string): Promise<void> {
  const response = await apiFetch("/me/push/suscripciones", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint }),
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
}
