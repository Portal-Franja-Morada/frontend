import type {
  CreateFeedbackBody,
  CreateFeedbackResponse,
} from "../types/feedback";
import { apiFetch, readApiError } from "./api";

function isCreateFeedbackResponse(
  data: unknown,
): data is CreateFeedbackResponse {
  if (!data || typeof data !== "object") {
    return false;
  }
  return typeof (data as Record<string, unknown>).id === "string";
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
