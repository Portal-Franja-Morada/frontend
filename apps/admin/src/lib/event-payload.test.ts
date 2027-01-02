import { describe, expect, it } from "vitest";
import { buildEventPayload, type EventFormValues } from "./event-payload";

const base: EventFormValues = {
  titulo: "  Charla de bienvenida  ",
  descripcion: " Una charla ",
  lugar: "  Aula magna  ",
  categoria: "examen-inscripcion-1",
  fecha: "2026-12-10",
  hasta: "",
  horaInicio: "18:00",
  horaFin: "20:00",
  todoElDia: false,
};

describe("buildEventPayload", () => {
  it("arma el payload con horas y manda la categoría", () => {
    expect(buildEventPayload(base)).toEqual({
      titulo: "Charla de bienvenida",
      descripcion: "Una charla",
      lugar: "Aula magna",
      categoria: "examen-inscripcion-1",
      todoElDia: false,
      inicio: "2026-12-10T18:00:00-03:00",
      fin: "2026-12-10T20:00:00-03:00",
    });
  });

  it("deja el fin en null si falta la hora de fin", () => {
    expect(buildEventPayload({ ...base, horaFin: "" }).fin).toBeNull();
  });

  it("un evento de todo el día de un solo día arranca a las 00:00 y deja el fin en null", () => {
    const payload = buildEventPayload({
      ...base,
      todoElDia: true,
      horaInicio: "",
      horaFin: "",
    });
    expect(payload.inicio).toBe("2026-12-10T00:00:00-03:00");
    expect(payload.fin).toBeNull();
    expect(payload.todoElDia).toBe(true);
    expect(payload.categoria).toBe("examen-inscripcion-1");
  });

  it("un rango de todo el día termina a las 23:59:59.999 del último día", () => {
    const payload = buildEventPayload({
      ...base,
      todoElDia: true,
      horaInicio: "",
      horaFin: "",
      hasta: "2026-12-14",
    });
    expect(payload.inicio).toBe("2026-12-10T00:00:00-03:00");
    expect(payload.fin).toBe("2026-12-14T23:59:59.999-03:00");
  });

  it("ignora las horas cargadas cuando es todo el día", () => {
    const payload = buildEventPayload({ ...base, todoElDia: true });
    expect(payload.inicio).toBe("2026-12-10T00:00:00-03:00");
  });
});
