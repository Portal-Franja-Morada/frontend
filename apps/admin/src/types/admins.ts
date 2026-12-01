export type AdminCentroItem = {
  id: string;
  email: string;
  rol: "ADMIN";
  emailVerificado: boolean;
  registradoAt: string;
  nombre: string | null;
  apellido: string | null;
};

export type UsuarioBusquedaItem = {
  id: string;
  email: string;
  nombre: string | null;
  apellido: string | null;
  rol: "STUDENT" | "VERIFIED_STUDENT" | "ADMIN";
};

export type UsuarioBusquedaResponse = {
  total: number;
  items: UsuarioBusquedaItem[];
};

export type AdminCentroListResponse = {
  total: number;
  items: AdminCentroItem[];
};

export type CambiarRolBody = {
  rol: "ADMIN" | "STUDENT";
};

export type CambiarRolResponse = {
  id: string;
  email: string;
  rol: "ADMIN" | "STUDENT" | "VERIFIED_STUDENT";
};
