import { describe, expect, it } from "vitest";
import {
  addOneDay,
  argentinaDayEndIso,
  argentinaDayStartIso,
  argentinaEndIso,
  endsNextDay,
  eventDurationMinutes,
  formatDuration,
  isFinEqualInicio,
} from "./event-datetime";

describe("endsNextDay", () => {
  it("es verdadero solo cuando el fin es menor que el inicio", () => {
    expect(endsNextDay("22:00", "00:00")).toBe(true);
    expect(endsNextDay("18:00", "09:00")).toBe(true);
    expect(endsNextDay("18:00", "20:00")).toBe(false);
    expect(endsNextDay("18:00", "18:00")).toBe(false);
    expect(endsNextDay("18:00", "")).toBe(false);
  });
});

describe("isFinEqualInicio", () => {
  it("detecta horas iguales y no se confunde con campos vacíos", () => {
    expect(isFinEqualInicio("18:00", "18:00")).toBe(true);
    expect(isFinEqualInicio("18:00", "18:01")).toBe(false);
    expect(isFinEqualInicio("", "")).toBe(false);
  });
});

describe("addOneDay", () => {
  it("pasa de mes y de año", () => {
    expect(addOneDay("2026-12-10")).toBe("2026-12-11");
    expect(addOneDay("2026-12-31")).toBe("2027-01-01");
    expect(addOneDay("2028-02-28")).toBe("2028-02-29");
  });
});

describe("argentinaEndIso", () => {
  it("deja el fin en la misma fecha si no cruza medianoche", () => {
    expect(argentinaEndIso("2026-12-10", "18:00", "20:00")).toBe(
      "2026-12-10T20:00:00-03:00",
    );
  });

  it("pone el fin al día siguiente si cruza medianoche", () => {
    expect(argentinaEndIso("2026-12-10", "22:00", "00:00")).toBe(
      "2026-12-11T00:00:00-03:00",
    );
    expect(argentinaEndIso("2026-12-31", "23:00", "01:30")).toBe(
      "2027-01-01T01:30:00-03:00",
    );
  });
});

describe("argentinaDayStartIso y argentinaDayEndIso", () => {
  it("delimitan el día completo en hora argentina", () => {
    expect(argentinaDayStartIso("2026-03-08")).toBe(
      "2026-03-08T00:00:00-03:00",
    );
    expect(argentinaDayEndIso("2026-03-08")).toBe(
      "2026-03-08T23:59:59.999-03:00",
    );
  });

  it("no mueven la fecha, aunque sea fin de mes o de año", () => {
    expect(argentinaDayStartIso("2026-12-31")).toBe(
      "2026-12-31T00:00:00-03:00",
    );
    expect(argentinaDayEndIso("2027-01-01")).toBe(
      "2027-01-01T23:59:59.999-03:00",
    );
    expect(argentinaDayEndIso("2028-02-29")).toBe(
      "2028-02-29T23:59:59.999-03:00",
    );
  });
});

describe("eventDurationMinutes y formatDuration", () => {
  it("calcula la duración, también cruzando medianoche", () => {
    expect(eventDurationMinutes("18:00", "20:30")).toBe(150);
    expect(eventDurationMinutes("22:00", "00:00")).toBe(120);
    expect(eventDurationMinutes("18:00", "09:00")).toBe(15 * 60);
  });

  it("no calcula si falta una hora o son iguales", () => {
    expect(eventDurationMinutes("18:00", "")).toBeNull();
    expect(eventDurationMinutes("18:00", "18:00")).toBeNull();
  });

  it("escribe la duración en horas y minutos", () => {
    expect(formatDuration(150)).toBe("2 h 30 min");
    expect(formatDuration(120)).toBe("2 h");
    expect(formatDuration(45)).toBe("45 min");
  });
});
