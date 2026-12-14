import type { NotificacionTipo } from "../types/notificaciones";
import type { Role } from "../types/auth";

export const NOTIFICACIONES_POLL_MS = 60_000;

export function formatNotificacionBadge(noLeidas: number): string | null {
  if (noLeidas <= 0) return null;
  if (noLeidas > 9) return "9+";
  return String(noLeidas);
}

export function notificacionCampanitaAriaLabel(noLeidas: number): string {
  if (noLeidas <= 0) return "Notificaciones, sin nuevas";
  if (noLeidas > 9) return "Notificaciones, más de 9 sin leer";
  return `Notificaciones, ${noLeidas} sin leer`;
}

export function notificacionTipoEtiqueta(tipo: NotificacionTipo): string {
  return tipo === "novedad" ? "Novedad" : "Evento";
}

export function formatNotificacionRelativeTime(
  publicadaEn: string,
  now: Date,
): string {
  const ms = now.getTime() - new Date(publicadaEn).getTime();
  if (Number.isNaN(ms) || ms < 60_000) return "ahora";
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `hace ${days} d`;
}

export function shouldPollNotificaciones(tabVisible: boolean): boolean {
  return tabVisible;
}

export function shouldHideCampanitaPorEstado(status: number): boolean {
  return status === 401 || status === 403 || status === 404;
}

export function canShowNotificacionesCampanita(rol: Role): boolean {
  return (
    rol === "STUDENT" ||
    rol === "VERIFIED_STUDENT" ||
    rol === "ADMIN" ||
    rol === "SUPER_ADMIN"
  );
}

export function notificacionDestinoUrl(
  href: string,
  landingBase: string,
): string {
  if (/^https?:\/\//i.test(href)) return href;
  const base = landingBase.replace(/\/$/, "");
  return `${base}${href.startsWith("/") ? href : `/${href}`}`;
}

export function unreadIdsAtOpen(
  items: Array<{ id: string; noLeida: boolean }>,
): Set<string> {
  return new Set(items.filter((item) => item.noLeida).map((item) => item.id));
}
