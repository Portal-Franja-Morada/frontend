/** Contrato de GET /me/notificaciones (backend PR #87). */
export type NotificacionTipo = "novedad" | "evento";

export type NotificacionItem = {
  id: string;
  tipo: NotificacionTipo;
  titulo: string;
  href: string;
  publicadaEn: string;
  noLeida: boolean;
};

export type NotificacionesListResponse = {
  items: NotificacionItem[];
  nextCursor: string | null;
  noLeidas: number;
};

export type NotificacionesNoLeidasResponse = {
  noLeidas: number;
};
