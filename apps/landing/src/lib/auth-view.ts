export type AuthView = "login" | "register";

type AuthViewCopy = {
  path: string;
  breadcrumb: string;
  heading: string;
  documentTitle: string;
  announcement: string;
};

export const AUTH_VIEWS: Record<AuthView, AuthViewCopy> = {
  login: {
    path: "/ingresar",
    breadcrumb: "Inicio / Ingresar",
    heading: "INGRESÁ A TU CUENTA.",
    documentTitle: "Ingresar | Franja Morada · Económicas",
    announcement: "Ingresar: formulario para entrar a tu cuenta.",
  },
  register: {
    path: "/registro",
    breadcrumb: "Inicio / Crear cuenta",
    heading: "CREÁ TU CUENTA.",
    documentTitle: "Crear cuenta | Franja Morada · Económicas",
    announcement: "Crear cuenta: formulario de registro.",
  },
};

export function viewFromPathname(pathname: string): AuthView | null {
  const clean = pathname.replace(/\/+$/, "");
  if (clean === AUTH_VIEWS.login.path) return "login";
  if (clean === AUTH_VIEWS.register.path) return "register";
  return null;
}

/** Solo se conserva `redirect` al cambiar de vista; `?estado=` es de DEV y no viaja. */
export function buildAuthUrl(view: AuthView, search: string): string {
  const redirect = new URLSearchParams(search).get("redirect");
  const params = new URLSearchParams();
  if (redirect) {
    params.set("redirect", redirect);
  }
  const query = params.toString();
  return `${AUTH_VIEWS[view].path}${query ? `?${query}` : ""}`;
}
