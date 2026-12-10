import { describe, expect, it } from "vitest";
import {
  AUTH_BUSY_USER_MESSAGE,
  authBusyMessageIfApplicable,
  isAuthBusyError,
  userMessageForApiError,
} from "./api-error-messages";

describe("AUTH_BUSY", () => {
  it("reconoce el código AUTH_BUSY", () => {
    expect(isAuthBusyError({ code: "AUTH_BUSY", status: 503 })).toBe(true);
    expect(isAuthBusyError({ code: "RATE_LIMITED", status: 429 })).toBe(false);
  });

  it("devuelve el mensaje fijo para el usuario", () => {
    expect(
      authBusyMessageIfApplicable({ code: "AUTH_BUSY", status: 503 }),
    ).toBe(AUTH_BUSY_USER_MESSAGE);
    expect(
      authBusyMessageIfApplicable({ code: "INTERNAL_ERROR", status: 500 }),
    ).toBeNull();
  });

  it("userMessageForApiError prioriza AUTH_BUSY sobre el message del servidor", () => {
    expect(
      userMessageForApiError({
        code: "AUTH_BUSY",
        message: "Servicio ocupado",
      }),
    ).toBe(AUTH_BUSY_USER_MESSAGE);
    expect(
      userMessageForApiError({
        code: "FORBIDDEN",
        message: "Contraseña incorrecta",
      }),
    ).toBe("Contraseña incorrecta");
  });
});
