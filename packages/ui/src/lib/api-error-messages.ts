export const AUTH_BUSY_USER_MESSAGE =
  "Hay mucha demanda en este momento. Esperá unos segundos y volvé a intentar.";

export type ApiErrorLike = {
  code: string;
  status?: number;
};

export function isAuthBusyError(error: ApiErrorLike): boolean {
  return error.code === "AUTH_BUSY";
}

/** Mensaje fijo para AUTH_BUSY; `null` si el caller debe usar otra lógica. */
export function authBusyMessageIfApplicable(
  error: ApiErrorLike,
): string | null {
  return isAuthBusyError(error) ? AUTH_BUSY_USER_MESSAGE : null;
}

export function userMessageForApiError(error: {
  code: string;
  message: string;
}): string {
  return authBusyMessageIfApplicable(error) ?? error.message;
}
