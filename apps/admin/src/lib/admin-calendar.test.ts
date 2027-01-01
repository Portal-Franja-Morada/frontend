import { describe, expect, it } from "vitest";
import type { AdminEvent } from "../types/content";
import { mapAdminEventToCalendarItem } from "./admin-calendar";

const baseEvent: AdminEvent = {
  id: "11111111-1111-1111-1111-111111111111",
  slug: "charla-de-bienvenida",
  titulo: "Charla de bienvenida",
  descripcion: "Una charla",
  lugar: "Aula magna",
  inicio: "2026-03-08T23:00:00.000Z",
  fin: null,
  categoria: "evento",
  todoElDia: false,
  imagenUrl: null,
  imagenPublicId: null,
  galeria: [],
  estado: "publicado",
  publicadoAt: "2026-02-20T12:00:00.000Z",
  autorId: "22222222-2222-2222-2222-222222222222",
  createdAt: "2026-02-20T12:00:00.000Z",
  updatedAt: "2026-02-20T12:00:00.000Z",
};

describe("mapAdminEventToCalendarItem", () => {
  it("lleva al editor del evento y muestra el estado como badge", () => {
    expect(mapAdminEventToCalendarItem(baseEvent)).toEqual({
      key: baseEvent.id,
      titulo: "Charla de bienvenida",
      inicio: "2026-03-08T23:00:00.000Z",
      fin: null,
      lugar: "Aula magna",
      href: `/eventos/${baseEvent.id}/editar`,
      badge: "Publicado",
      categoria: "evento",
      todoElDia: false,
    });
  });

  it("marca los borradores", () => {
    expect(
      mapAdminEventToCalendarItem({ ...baseEvent, estado: "borrador" }).badge,
    ).toBe("Borrador");
  });

  it("pasa la categoría y el día completo tal como vienen de la API", () => {
    const item = mapAdminEventToCalendarItem({
      ...baseEvent,
      categoria: "feriado-nacional",
      todoElDia: true,
      inicio: "2026-03-09T03:00:00.000Z",
      fin: "2026-03-11T02:59:59.999Z",
    });
    expect(item.categoria).toBe("feriado-nacional");
    expect(item.todoElDia).toBe(true);
  });
});
