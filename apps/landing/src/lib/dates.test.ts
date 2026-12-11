import { describe, expect, it } from "vitest";
import { endsNextDay, formatEventTimeRange } from "./dates";

// Argentina es UTC-3 todo el año: 22:00 allá son las 01:00 UTC del día siguiente.
describe("endsNextDay", () => {
  it("mismo día: no termina al día siguiente", () => {
    expect(
      endsNextDay("2026-12-01T18:00:00.000Z", "2026-12-01T20:00:00.000Z"),
    ).toBe(false);
  });

  it("cruce de medianoche: 22:00 a 00:00 de Argentina", () => {
    expect(
      endsNextDay("2026-12-25T01:00:00.000Z", "2026-12-25T03:00:00.000Z"),
    ).toBe(true);
  });

  it("fin en null: no hay nada que aclarar", () => {
    expect(endsNextDay("2026-12-01T18:00:00.000Z", null)).toBe(false);
  });

  it("cruce de mes: 30/11 a 1/12", () => {
    expect(
      endsNextDay("2026-12-01T01:00:00.000Z", "2026-12-01T03:00:00.000Z"),
    ).toBe(true);
  });

  it("cruce de año: 31/12 a 1/1", () => {
    expect(
      endsNextDay("2027-01-01T01:00:00.000Z", "2027-01-01T03:00:00.000Z"),
    ).toBe(true);
  });

  it("24/12 22:00 a 00:00 del 25", () => {
    // 24/12 22:00 AR = 25/12 01:00Z · 25/12 00:00 AR = 25/12 03:00Z
    expect(
      endsNextDay("1999-12-25T01:00:00.000Z", "1999-12-25T03:00:00.000Z"),
    ).toBe(true);
  });

  it("compara el día de Argentina, no el de UTC", () => {
    // 20:00 y 23:30 de Argentina: mismo día aunque el fin ya es 02:30Z del siguiente
    expect(
      endsNextDay("2026-12-01T23:00:00.000Z", "2026-12-02T02:30:00.000Z"),
    ).toBe(false);
  });

  it("un evento largo que termina dos días después también lo marca", () => {
    expect(
      endsNextDay("2026-12-01T15:00:00.000Z", "2026-12-03T15:00:00.000Z"),
    ).toBe(true);
  });
});

describe("formatEventTimeRange", () => {
  it("arma el rango con las horas de Argentina", () => {
    expect(
      formatEventTimeRange(
        "2026-12-25T01:00:00.000Z",
        "2026-12-25T03:00:00.000Z",
      ),
    ).toBe("22:00 a 00:00 h");
  });

  it("sin fin muestra solo el inicio", () => {
    expect(formatEventTimeRange("2026-12-01T18:00:00.000Z", null)).toBe(
      "15:00 h",
    );
  });
});
