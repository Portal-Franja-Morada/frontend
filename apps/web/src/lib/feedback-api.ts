import type {
  CreateFeedbackBody,
  CreateFeedbackResponse,
} from "../types/feedback";
import { apiFetch, readApiError } from "./api";

const MENSAJE_MAX = 2000;

function isCreateFeedbackResponse(
  data: unknown,
): data is CreateFeedbackResponse {
  if (!data || typeof data !== "object") {
    return false;
  }
  const record = data as Record<string, unknown>;
  return typeof record.id === "string";
}

export function validateFeedbackMensaje(mensaje: string): string | null {
  const trimmed = mensaje.trim();
  if (!trimmed) {
    return "Contanos qué pasó.";
  }
  if (trimmed.length > MENSAJE_MAX) {
    return `El mensaje no puede superar ${MENSAJE_MAX} caracteres.`;
  }
  return null;
}

export async function submitFeedback(
  body: CreateFeedbackBody,
): Promise<CreateFeedbackResponse> {
  const response = await apiFetch("/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw await readApiError(response);
  }

  const data: unknown = await response.json();
  if (!isCreateFeedbackResponse(data)) {
    throw new Error("Respuesta de reporte inválida");
  }
  return data;
}
