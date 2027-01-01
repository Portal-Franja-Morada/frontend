import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NuevoEventoForm } from "./NuevoEventoDialog";
import type { EventFormValues } from "../lib/event-payload";

const baseForm: EventFormValues = {
  titulo: "Feriado nacional",
  descripcion: "",
  lugar: "",
  categoria: "feriado-nacional",
  fecha: "2026-03-09",
  hasta: "",
  horaInicio: "",
  horaFin: "",
  todoElDia: true,
};

const props = {
  busy: false,
  error: null,
  fieldErrors: [],
  onFormChange: () => {},
  onSubmit: () => {},
  onCancel: () => {},
};

function render(form: EventFormValues = baseForm) {
  return renderToStaticMarkup(<NuevoEventoForm form={form} {...props} />);
}

describe("NuevoEventoForm", () => {
  it("muestra título, categoría con su color y el día precargado", () => {
    const html = render();

    expect(html).toContain('id="event-title"');
    expect(html).toContain('id="event-date"');
    expect(html).toContain('value="2026-03-09"');
    // Punto de color de la categoría actual (feriado nacional #c8942e).
    expect(html).toContain("background-color:#c8942e");
    expect(html).toContain('value="feriado-nacional"');
    expect(html).toContain("Feriado nacional");
  });

  it("con todo el día muestra Hasta y oculta las horas", () => {
    const html = render();

    expect(html).toContain("Todo el día");
    expect(html).toContain('id="event-until"');
    expect(html).not.toContain('id="event-time-start"');
    expect(html).not.toContain('id="event-time-end"');
  });

  it("con horas no muestra Hasta", () => {
    const html = render({
      ...baseForm,
      todoElDia: false,
      horaInicio: "18:00",
      horaFin: "20:00",
    });

    expect(html).toContain('id="event-time-start"');
    expect(html).toContain('id="event-time-end"');
    expect(html).not.toContain('id="event-until"');
  });

  it("marca lugar y descripción como opcionales", () => {
    const html = render();

    expect(html).toContain("Lugar");
    expect(html).toContain("(opcional)");
  });

  it("muestra el error de guardado con rol de alerta", () => {
    const html = renderToStaticMarkup(
      <NuevoEventoForm
        form={baseForm}
        {...props}
        error="No pudimos conectarnos con el servidor y no guardamos nada."
      />,
    );

    expect(html).toContain('role="alert"');
    expect(html).toContain("No pudimos conectarnos con el servidor");
  });
});
