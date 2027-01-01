import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EventCalendar, type EventCalendarItem } from "./event-calendar";

const events: EventCalendarItem[] = [
  {
    key: "charla",
    titulo: "Charla de bienvenida",
    inicio: "2026-03-08T23:00:00.000Z",
    fin: "2026-03-09T01:00:00.000Z",
    lugar: "Aula magna",
    href: "/eventos/charla",
  },
  {
    key: "taller",
    titulo: "Taller de apuntes",
    inicio: "2026-03-08T12:00:00.000Z",
    fin: null,
    lugar: "Biblioteca",
    href: "/eventos/taller",
  },
  {
    key: "feria",
    titulo: "Feria de materias",
    inicio: "2026-03-08T16:00:00.000Z",
    fin: null,
    lugar: "Patio",
    href: "/eventos/feria",
  },
];

function render(selectedKey: string, list: EventCalendarItem[] = events) {
  return renderToStaticMarkup(
    <EventCalendar
      year={2026}
      month={2}
      events={list}
      selectedKey={selectedKey}
      onSelectDay={() => {}}
      onChangeMonth={() => {}}
      todayKey="2026-03-10"
    />,
  );
}

describe("EventCalendar", () => {
  it("muestra el mes visible y marca el día seleccionado", () => {
    const html = render("2026-03-08");

    expect(html).toContain("Marzo 2026");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("domingo, 8 de marzo");
    expect(html).toContain("3 eventos");
  });

  it("lista en el panel todo lo del día elegido, con hora y lugar", () => {
    const html = render("2026-03-08");

    expect(html).toContain("20:00 a 22:00 h");
    expect(html).toContain("Charla de bienvenida");
    expect(html).toContain("Aula magna");
    expect(html).toContain('href="/eventos/charla"');
  });

  it("resume los eventos que no entran como chip", () => {
    const html = render("2026-03-08");

    // Tres eventos en el día: dos chips y el resumen del resto.
    expect(html).toContain("+1 más");
  });

  it("un día sin eventos muestra el mensaje de vacío", () => {
    const html = render("2026-03-15");

    expect(html).toContain("No hay eventos este día");
    expect(html).toContain("0 eventos");
  });

  it("agrupa por día argentino: 23:00 del 8 en Argentina cae el 8, no el 9", () => {
    const html = render("2026-03-08");

    expect(html).toContain('aria-label="domingo, 8 de marzo, 3 eventos"');
    expect(html).toContain('aria-label="lunes, 9 de marzo, 0 eventos"');
  });
});
