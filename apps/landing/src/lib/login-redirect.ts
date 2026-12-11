import type { MeResponse } from "./auth-api";
import { getAdminAppUrl, getWebAppUrl } from "./site-urls";

/**
 * Valida un path de redirect post-login contra el origin de la landing.
 * Devuelve pathname+search+hash relativos o null si el destino no es seguro.
 */
export function validatePostLoginRedirectPath(
  raw: string | null,
  origin: string,
): string | null {
  if (!raw) {
    return null;
  }

  const path = raw.trim();
  if (!path) {
    return null;
  }

  if (path.startsWith("//")) {
    return null;
  }
  if (path.includes("\\")) {
    return null;
  }
  if (path.includes("@")) {
    return null;
  }
  if (/%2f%2f/i.test(path)) {
    return null;
  }
  if (!path.startsWith("/")) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(path, origin);
  } catch {
    return null;
  }

  if (url.origin !== origin) {
    return null;
  }
  if (url.pathname.startsWith("//") || url.pathname.includes("\\")) {
    return null;
  }

  return `${url.pathname}${url.search}${url.hash}`;
}

function isAdminPanel(rol: MeResponse["rol"]): boolean {
  return rol === "ADMIN" || rol === "SUPER_ADMIN";
}

export function resolveAccountHomeUrl(me: MeResponse): string {
  if (isAdminPanel(me.rol)) {
    return `${getAdminAppUrl()}/`;
  }

  if (me.rol === "PUBLIC") {
    return "/ingresar";
  }

  if (!me.emailVerificado) {
    return "/confirmar-email";
  }

  return `${getWebAppUrl()}/perfil`;
}

export function resolvePostLoginUrl(me: MeResponse): string {
  if (typeof window !== "undefined") {
    const redirect = validatePostLoginRedirectPath(
      new URLSearchParams(window.location.search).get("redirect"),
      window.location.origin,
    );
    if (redirect) {
      return redirect;
    }
  }

  return resolveAccountHomeUrl(me);
}
