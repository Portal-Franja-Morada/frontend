import { describe, expect, it } from "vitest";
import { buildEventsRangeUrl } from "./fetch-events";
import { mapPublicEventToCalendarItem } from "./map-calendar-event";

describe("buildEventsRangeUrl", () => {
  it("pide un mes con rango desde/hasta y sin pasados", () => {
    const url = buildEventsRangeUrl(
      "https://api.test",
      "2026-03-01T00:00:00-03:00",
      "2026-04-01T00:00:00-03:00",
      2,
      50,
    );

    expect(url.pathname).toBe("/public/events");
    expect(url.searchParams.get("desde")).toBe("2026-03-01T00:00:00-03:00");
    expect(url.searchParams.get("hasta")).toBe("2026-04-01T00:00:00-03:00");
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.get("limit")).toBe("50");
    expect(url.searchParams.has("pasados")).toBe(false);
  });
});

describe("mapPublicEventToCalendarItem", () => {
  it("arma el item del calendario con link al detalle del evento", () => {
    const item = mapPublicEventToCalendarItem({
      slug: "charla-de-bienvenida",
      titulo: "Charla de bienvenida",
      descripcion: "Una charla",
      lugar: "Aula magna",
      inicio: "2026-03-08T23:00:00.000Z",
      fin: null,
      imagenUrl: null,
      galeria: [],
      publicadoAt: "2026-02-20T12:00:00.000Z",
    });

    expect(item).toEqual({
      key: "charla-de-bienvenida",
      titulo: "Charla de bienvenida",
      inicio: "2026-03-08T23:00:00.000Z",
      fin: null,
      lugar: "Aula magna",
      href: "/eventos/charla-de-bienvenida",
    });
  });
});
