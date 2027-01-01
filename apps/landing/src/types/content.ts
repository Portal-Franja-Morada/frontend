/** Copiado de @franja/shared (backend) — solo tipos públicos de contenido. */

export type PublicGaleriaImagen = {
  url: string;
};

export type PublicPost = {
  slug: string;
  titulo: string;
  resumen: string;
  imagenUrl: string | null;
  galeria: PublicGaleriaImagen[];
  publicadoAt: string;
};

export type PublicEvent = {
  slug: string;
  titulo: string;
  descripcion: string;
  lugar: string;
  inicio: string;
  fin: string | null;
  /** Id de categoría del catálogo compartido con el backend. */
  categoria: string;
  /** Día completo: ocupa todos los días del rango `inicio` a `fin`. */
  todoElDia: boolean;
  imagenUrl: string | null;
  galeria: PublicGaleriaImagen[];
  publicadoAt: string;
};

export type HomeResponse = {
  novedades: PublicPost[];
  eventos: PublicEvent[];
};

export type PublicPostsPage = {
  items: PublicPost[];
  page: number;
  total: number;
};

export type PublicPostDetail = PublicPost & {
  cuerpo: string;
};

export type PublicEventsPage = {
  items: PublicEvent[];
  page: number;
  total: number;
};

export type PublicEventDetail = PublicEvent & {
  googleCalendarUrl: string;
};
