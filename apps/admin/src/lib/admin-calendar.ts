import type { EventCalendarItem } from "@franja/ui/components/event-calendar";
import type { AdminEvent } from "../types/content";

/** Evento del admin como item del calendario: abre el editor y muestra el estado. */
export function mapAdminEventToCalendarItem(
  event: AdminEvent,
): EventCalendarItem {
  return {
    key: event.id,
    titulo: event.titulo,
    inicio: event.inicio,
    fin: event.fin,
    lugar: event.lugar,
    href: `/eventos/${event.id}/editar`,
    badge: event.estado === "publicado" ? "Publicado" : "Borrador",
    categoria: event.categoria,
    todoElDia: event.todoElDia,
  };
}
