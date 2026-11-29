import type { MeResponse } from "./auth-api";
import { getAdminAppUrl, getWebAppUrl } from "./site-urls";

function safeRelativeRedirect(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return null;
  }
  return raw;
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
    const redirect = safeRelativeRedirect(
      new URLSearchParams(window.location.search).get("redirect"),
    );
    if (redirect) {
      return redirect;
    }
  }

  return resolveAccountHomeUrl(me);
}
