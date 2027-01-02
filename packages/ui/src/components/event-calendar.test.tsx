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
    categoria: "evento",
    todoElDia: false,
  },
  {
    key: "taller",
    titulo: "Taller de apuntes",
    inicio: "2026-03-08T12:00:00.000Z",
    fin: null,
    lugar: "Biblioteca",
    href: "/eventos/taller",
    categoria: "inscripcion-cursada",
    todoElDia: false,
  },
  {
    key: "feria",
    titulo: "Feria de materias",
    inicio: "2026-03-08T16:00:00.000Z",
    fin: null,
    lugar: "Patio",
    href: "/eventos/feria",
    categoria: "evento",
    todoElDia: false,
  },
];

const seminario: EventCalendarItem = {
  key: "seminario",
  titulo: "Seminario de ingreso",
  inicio: "2026-02-27T12:00:00.000Z",
  // 03:00 UTC = 00:00 de Argentina: termina exactamente en la medianoche del 3.
  fin: "2026-03-03T03:00:00.000Z",
  lugar: "Aula magna",
  href: "/eventos/seminario",
  categoria: "receso",
  todoElDia: true,
};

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

  it("resume los eventos que no entran como chip, contando los dos tipos", () => {
    const feriado: EventCalendarItem = {
      ...seminario,
      key: "feriado",
      titulo: "Feriado",
      inicio: "2026-03-08T12:00:00.000Z",
      fin: null,
    };
    const html = render("2026-03-08", [...events, feriado]);

    // Cuatro items en el día (una barra + tres chips): dos visibles y el resto.
    expect(html).toContain("+2 más");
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

  it("pinta el día completo como barra de color, sin horario, en cada día del rango", () => {
    const html = render("2026-03-02", [...events, seminario]);

    // La grilla de marzo arranca el lunes 23 de febrero: el rango cae adentro.
    expect(html).toContain('aria-label="viernes, 27 de febrero, 1 evento"');
    expect(html).toContain('aria-label="lunes, 2 de marzo, 1 evento"');
    expect(html).toContain('aria-label="martes, 3 de marzo, 1 evento"');
    // Sin horario y con el color de la categoría (receso #d6ebc4).
    expect(html).toContain("Seminario de ingreso");
    expect(html).toContain("background-color:#d6ebc4");
  });

  it("un evento con hora no se pinta en los días del rango de otro", () => {
    const html = render("2026-03-02", [...events, seminario]);

    // El panel del 2 de marzo muestra solo el seminario, sin horario.
    expect(html).not.toContain("20:00 a 22:00 h");
    // La charla sigue pintándose únicamente en su día.
    expect(html).toContain('aria-label="domingo, 8 de marzo, 3 eventos"');
  });

  it("muestra una leyenda con las categorías del mes, sin duplicados y en orden", () => {
    const html = render("2026-03-08", [
      ...events,
      { ...events[0], key: "otra", titulo: "Otra charla" },
      seminario,
    ]);

    expect(html).toContain("Evento");
    expect(html).toContain("Receso");
    expect(html).toContain("Inscripción a cursada");
    // Categorías ausentes no aparecen.
    expect(html).not.toContain("Cursada");
    // Sin duplicados: dos items de categoría evento, un solo punto "Evento".
    expect(html.match(/Evento/g)).toHaveLength(1);
  });

  it("el panel del día muestra color, rango y link para un item de día completo", () => {
    const html = render("2026-03-02", [...events, seminario]);

    expect(html).toContain("Todo el día");
    expect(html).toContain("27/02 al 03/03");
    expect(html).toContain("Seminario de ingreso");
    expect(html).toContain("Aula magna");
    expect(html).toContain('href="/eventos/seminario"');
    expect(html).toContain("background-color:#d6ebc4");
  });

  it("un día completo de un solo día muestra “Todo el día” sin rango", () => {
    const unDia: EventCalendarItem = {
      ...seminario,
      fin: null,
      inicio: "2026-03-05T12:00:00.000Z",
    };
    const html = render("2026-03-05", [...events, unDia]);

    expect(html).toContain("Todo el día");
    expect(html).not.toContain("al 05/03");
  });
});
