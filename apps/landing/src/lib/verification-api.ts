import { apiFetch, isNetworkError, readApiError } from "./auth-api";

export type VerificationReason = "dni_no_en_padron" | "nombre_no_coincide";

export type VerificationStatus =
  "sin_enviar" | "pendiente" | "verificado" | "rechazado";

export type MeVerification = {
  email: string;
  emailVerificado: boolean;
  verificacion: {
    estado: VerificationStatus;
    motivo: VerificationReason | null;
    motivoRechazo: string | null;
  };
};

/**
 * Contrato de verificación por DNI (lo implementa el backend después de este
 * front; hasta entonces la consulta responde 404 y la pantalla usa el
 * formulario de nombre, apellido y DNI):
 *
 * 1. `POST /me/verificacion/consulta` con `{ dni }` → 200
 *    `{ estado: "en_padron", nombreCompleto }` o `{ estado: "no_en_padron" }`.
 * 2. `POST /me/verificacion` con `{ dni }` → `{ estado: "verificado" }`.
 * 3. `POST /me/verificacion` con `{ dni, nombre, apellido, declaraNoSer? }` →
 *    `{ estado: "pendiente", motivo }`.
 */
export type VerificationPayload = {
  dni: string;
  nombre: string;
  apellido: string;
  /** Solo cuando la persona llegó desde "No soy yo". */
  declaraNoSer?: true;
};

export type VerificationResult = {
  estado: "verificado" | "pendiente";
  motivo: VerificationReason | null;
};

export type DniLookup =
  | { estado: "en_padron"; nombreCompleto: string }
  | { estado: "no_en_padron" }
  // La consulta todavía no existe o no responde: se usa el formulario de hoy.
  | { estado: "no_disponible" };

function isLookupBody(
  data: unknown,
): data is
  { estado: "en_padron"; nombreCompleto: string } | { estado: "no_en_padron" } {
  if (!data || typeof data !== "object") return false;
  const record = data as Record<string, unknown>;
  if (record.estado === "no_en_padron") return true;
  return (
    record.estado === "en_padron" &&
    typeof record.nombreCompleto === "string" &&
    record.nombreCompleto.trim() !== ""
  );
}

/** Sesión actual. Lanza `ApiError` con status 401 si no hay sesión. */
export async function fetchMeVerification(): Promise<MeVerification> {
  const response = await apiFetch("/auth/me");
  if (!response.ok) {
    throw await readApiError(response);
  }
  return (await response.json()) as MeVerification;
}

/**
 * Busca el DNI en el padrón sin registrar nada. Devuelve `no_disponible`
 * (sin lanzar) si la consulta no existe (404, 405, 501), si el servidor falla
 * (5xx), si no hay red o si la respuesta no tiene la forma esperada: en todos
 * esos casos la pantalla sigue con el formulario de hoy, sin mostrar error.
 * Los errores que sí son de la persona (400, 401, 403, 429) se lanzan.
 */
export async function lookupDni(dni: string): Promise<DniLookup> {
  let response: Response;
  try {
    response = await apiFetch("/me/verificacion/consulta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dni }),
    });
  } catch (error) {
    if (isNetworkError(error)) return { estado: "no_disponible" };
    throw error;
  }

  if (!response.ok) {
    if (
      response.status === 404 ||
      response.status === 405 ||
      response.status >= 500
    ) {
      return { estado: "no_disponible" };
    }
    throw await readApiError(response);
  }

  try {
    const data: unknown = await response.json();
    return isLookupBody(data) ? data : { estado: "no_disponible" };
  } catch {
    return { estado: "no_disponible" };
  }
}

export async function submitVerification(
  payload: VerificationPayload | { dni: string },
): Promise<VerificationResult> {
  const response = await apiFetch("/me/verificacion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
  const data = (await response.json()) as {
    estado: VerificationResult["estado"];
    motivo?: VerificationReason | null;
  };
  return { estado: data.estado, motivo: data.motivo ?? null };
}

/** Confirmación: solo el DNI, el nombre ya lo mostró la consulta. */
export function confirmDni(dni: string): Promise<VerificationResult> {
  return submitVerification({ dni });
}

export async function resendEmailVerification(): Promise<void> {
  const response = await apiFetch("/auth/resend-verification", {
    method: "POST",
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
}

export async function logout(): Promise<void> {
  const response = await apiFetch("/auth/logout", { method: "POST" });
  if (!response.ok) {
    throw await readApiError(response);
  }
}
