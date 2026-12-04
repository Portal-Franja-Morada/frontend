export type AdminNavItem = {
  label: string;
  to: string;
  superAdminOnly?: boolean;
};

export const adminNavItems: AdminNavItem[] = [
  { label: "Resumen", to: "/" },
  { label: "Novedades", to: "/novedades" },
  { label: "Eventos", to: "/eventos" },
  { label: "Pendientes", to: "/pendientes" },
  { label: "Reportes", to: "/reportes" },
  { label: "Importar padrón", to: "/importar-padron" },
  { label: "Banco de apuntes", to: "/apuntes" },
  { label: "Importar apuntes", to: "/importar-apuntes" },
  { label: "Administradores", to: "/administradores", superAdminOnly: true },
];

export function isAdminNavActive(pathname: string, to: string): boolean {
  if (to === "/") {
    return pathname === "/";
  }

  return pathname === to || pathname.startsWith(`${to}/`);
}
