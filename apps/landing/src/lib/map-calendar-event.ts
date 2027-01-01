import type { EventCalendarItem } from "@franja/ui/components/event-calendar";
import type { PublicEvent } from "../types/content";

export function mapPublicEventToCalendarItem(
  event: PublicEvent,
): EventCalendarItem {
  return {
    key: event.slug,
    titulo: event.titulo,
    inicio: event.inicio,
    fin: event.fin,
    lugar: event.lugar,
    href: `/eventos/${event.slug}`,
    categoria: event.categoria,
    todoElDia: event.todoElDia,
  };
}
