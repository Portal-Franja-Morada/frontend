import { describe, expect, it } from "vitest";
import { canUseStudentPortal, isAdminPanelRole } from "./auth-roles";
import type { AuthUser } from "../types/auth";

function user(
  rol: AuthUser["rol"],
  estadoVerificacion?: "pendiente" | "verificado" | "rechazado",
): AuthUser {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    email: "test@mail.com",
    rol,
    emailVerificado: true,
    perfil: estadoVerificacion
      ? {
          nombreParaMostrar: "Test User",
          estadoVerificacion,
        }
      : null,
  };
}

describe("isAdminPanelRole", () => {
  it("reconoce ADMIN y SUPER_ADMIN", () => {
    expect(isAdminPanelRole("ADMIN")).toBe(true);
    expect(isAdminPanelRole("SUPER_ADMIN")).toBe(true);
  });

  it("rechaza otros roles", () => {
    expect(isAdminPanelRole("VERIFIED_STUDENT")).toBe(false);
    expect(isAdminPanelRole("STUDENT")).toBe(false);
  });
});

describe("canUseStudentPortal", () => {
  it("permite VERIFIED_STUDENT", () => {
    expect(canUseStudentPortal(user("VERIFIED_STUDENT"))).toBe(true);
  });

  it("permite admin verificado como estudiante", () => {
    expect(canUseStudentPortal(user("ADMIN", "verificado"))).toBe(true);
  });

  it("niega STUDENT sin verificación", () => {
    expect(canUseStudentPortal(user("STUDENT"))).toBe(false);
    expect(canUseStudentPortal(user("STUDENT", "pendiente"))).toBe(false);
  });
});
