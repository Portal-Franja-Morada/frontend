import type { Role } from "../types/auth";

export type AdminNavItem = {
  label: string;
  to: string;
  superAdminOnly?: boolean;
};

export const adminNavItems: AdminNavItem[] = [
  { label: "Panel de gestión", to: "/" },
  { label: "Novedades", to: "/novedades" },
  { label: "Eventos", to: "/eventos" },
  { label: "Calendario", to: "/calendario" },
  { label: "Pendientes", to: "/pendientes" },
  { label: "Reportes", to: "/reportes", superAdminOnly: true },
  { label: "Importar padrón", to: "/importar-padron" },
  { label: "Banco de apuntes", to: "/apuntes" },
  { label: "Administradores", to: "/administradores", superAdminOnly: true },
];

export function visibleAdminNavItems(rol: Role): AdminNavItem[] {
  return adminNavItems.filter(
    (item) => !item.superAdminOnly || rol === "SUPER_ADMIN",
  );
}

export function isAdminNavActive(pathname: string, to: string): boolean {
  if (to === "/") {
    return pathname === "/";
  }

  return pathname === to || pathname.startsWith(`${to}/`);
}
