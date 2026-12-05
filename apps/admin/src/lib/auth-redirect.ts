import { getWebAppUrl } from "./site-urls";

export const STUDENT_PORTAL_REDIRECT_MESSAGE =
  "Esta cuenta no tiene permisos de administración. Te llevamos a tu portal de estudiante.";

export const NOT_ADMIN_MESSAGE =
  "Esta cuenta no tiene permisos de administración.";

export function studentPortalPerfilUrl(): string {
  return `${getWebAppUrl()}/perfil`;
}

export function redirectToStudentPortal(): void {
  window.location.assign(studentPortalPerfilUrl());
}

export class StudentPortalRedirectError extends Error {
  readonly redirectUrl: string;

  constructor(
    message = STUDENT_PORTAL_REDIRECT_MESSAGE,
    redirectUrl = studentPortalPerfilUrl(),
  ) {
    super(message);
    this.name = "StudentPortalRedirectError";
    this.redirectUrl = redirectUrl;
  }
}

export class NotAdminError extends Error {
  constructor(message = NOT_ADMIN_MESSAGE) {
    super(message);
    this.name = "NotAdminError";
  }
}
