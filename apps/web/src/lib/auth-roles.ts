import type { AuthUser, Role } from "../types/auth";

export function isAdminPanelRole(rol: Role): boolean {
  return rol === "ADMIN" || rol === "SUPER_ADMIN";
}

export function canUseStudentPortal(user: AuthUser): boolean {
  if (user.rol === "VERIFIED_STUDENT") {
    return true;
  }
  return (
    isAdminPanelRole(user.rol) &&
    user.perfil?.estadoVerificacion === "verificado"
  );
}
