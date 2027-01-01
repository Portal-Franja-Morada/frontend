import { describe, expect, it } from "vitest";
import {
  argentinaDayKey,
  buildMonthGrid,
  coveredDayKeys,
  defaultSelectedKeyForMonth,
  formatDateKey,
  formatDayLabel,
  formatDayRangeLabel,
  formatTimeRange,
  groupEventsByDay,
  groupItemsByDay,
  isValidDateKey,
  monthLabel,
  monthRangeIso,
  monthRefFromKey,
  parseDateKey,
  shiftMonth,
  todayKeyInArgentina,
} from "./calendar";

describe("buildMonthGrid", () => {
  it("arma 42 celdas con lunes primero y arranca en la semana del día 1", () => {
    // Marzo 2026 empieza domingo: la grilla arranca el lunes 23 de febrero.
    const cells = buildMonthGrid(2026, 2);

    expect(cells).toHaveLength(42);
    expect(cells[0]).toMatchObject({ key: "2026-02-23", inMonth: false });
    expect(cells[6]).toMatchObject({ key: "2026-03-01", inMonth: true });
    expect(cells[41]).toMatchObject({ key: "2026-04-05", inMonth: false });
    expect(cells.filter((cell) => cell.inMonth)).toHaveLength(31);
  });

  it("cuando el día 1 cae lunes la grilla arranca el día 1", () => {
    // Junio 2026 empieza lunes.
    const cells = buildMonthGrid(2026, 5);

    expect(cells[0]).toMatchObject({ key: "2026-06-01", inMonth: true });
  });
});

describe("monthRangeIso", () => {
  it("devuelve el rango semiabierto del mes en hora de Argentina", () => {
    expect(monthRangeIso(2026, 2)).toEqual({
      desde: "2026-03-01T00:00:00-03:00",
      hasta: "2026-04-01T00:00:00-03:00",
    });
  });

  it("cruza el año en diciembre", () => {
    expect(monthRangeIso(2026, 11)).toEqual({
      desde: "2026-12-01T00:00:00-03:00",
      hasta: "2027-01-01T00:00:00-03:00",
    });
  });
});

describe("argentinaDayKey", () => {
  it("agrupa por día calendario de Argentina, no por UTC", () => {
    // 02:30 UTC del 8 de marzo = 23:30 del 7 de marzo en Argentina.
    expect(argentinaDayKey("2026-03-08T02:30:00.000Z")).toBe("2026-03-07");
    // 03:30 UTC del 8 de marzo = 00:30 del 8 de marzo en Argentina.
    expect(argentinaDayKey("2026-03-08T03:30:00.000Z")).toBe("2026-03-08");
  });
});

describe("todayKeyInArgentina", () => {
  it("usa el día argentino del instante recibido", () => {
    expect(todayKeyInArgentina(new Date("2026-03-08T02:30:00.000Z"))).toBe(
      "2026-03-07",
    );
  });
});

describe("groupEventsByDay", () => {
  it("agrupa por día argentino y ordena por inicio dentro del día", () => {
    const grouped = groupEventsByDay([
      { id: "tarde", inicio: "2026-03-08T21:00:00.000Z" },
      { id: "temprano", inicio: "2026-03-08T12:00:00.000Z" },
      { id: "noche-del-7", inicio: "2026-03-08T02:30:00.000Z" },
    ]);

    expect([...grouped.keys()]).toEqual(["2026-03-07", "2026-03-08"]);
    expect(grouped.get("2026-03-07")?.map((event) => event.id)).toEqual([
      "noche-del-7",
    ]);
    expect(grouped.get("2026-03-08")?.map((event) => event.id)).toEqual([
      "temprano",
      "tarde",
    ]);
  });
});

describe("date keys", () => {
  it("valida claves YYYY-MM-DD reales", () => {
    expect(isValidDateKey("2026-03-01")).toBe(true);
    expect(isValidDateKey("2026-02-30")).toBe(false);
    expect(isValidDateKey("2026-3-1")).toBe(false);
  });

  it("va y vuelve entre clave y fecha civil", () => {
    expect(formatDateKey(parseDateKey("2026-03-01"))).toBe("2026-03-01");
  });
});

describe("shiftMonth", () => {
  it("cruza el año en los dos sentidos", () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
    expect(shiftMonth(2026, 5, 0)).toEqual({ year: 2026, month: 5 });
  });
});

describe("monthLabel", () => {
  it("devuelve el mes y año en español", () => {
    expect(monthLabel(2026, 2)).toBe("Marzo 2026");
    expect(monthLabel(2026, 11)).toBe("Diciembre 2026");
  });
});

describe("formatDayLabel", () => {
  it("muestra el día de la grilla en español, sin depender de la zona del browser", () => {
    expect(formatDayLabel("2026-03-08")).toBe("domingo, 8 de marzo");
  });
});

describe("formatTimeRange", () => {
  it("muestra solo el inicio cuando no hay fin", () => {
    expect(formatTimeRange("2026-03-08T23:00:00.000Z", null)).toBe("20:00 h");
  });

  it("muestra el rango en hora de Argentina", () => {
    expect(
      formatTimeRange("2026-03-08T23:00:00.000Z", "2026-03-09T01:30:00.000Z"),
    ).toBe("20:00 a 22:30 h");
  });
});

describe("coveredDayKeys", () => {
  it("un evento con hora cubre solo el día argentino de inicio", () => {
    expect(
      coveredDayKeys({
        inicio: "2026-03-08T02:30:00.000Z",
        fin: "2026-03-08T05:00:00.000Z",
        todoElDia: false,
      }),
    ).toEqual(["2026-03-07"]);
  });

  it("día completo sin fin cubre un solo día", () => {
    expect(
      coveredDayKeys({
        inicio: "2026-03-08T03:00:00.000Z",
        fin: null,
        todoElDia: true,
      }),
    ).toEqual(["2026-03-08"]);
  });

  it("día completo cubre todos los días del rango, inclusive, aunque cruce de mes", () => {
    expect(
      coveredDayKeys({
        inicio: "2026-02-27T12:00:00.000Z",
        fin: "2026-03-02T12:00:00.000Z",
        todoElDia: true,
      }),
    ).toEqual(["2026-02-27", "2026-02-28", "2026-03-01", "2026-03-02"]);
  });

  it("si fin es anterior a inicio, cubre un solo día", () => {
    expect(
      coveredDayKeys({
        inicio: "2026-03-05T12:00:00.000Z",
        fin: "2026-03-03T12:00:00.000Z",
        todoElDia: true,
      }),
    ).toEqual(["2026-03-05"]);
  });
});

describe("groupItemsByDay", () => {
  it("pinta el día completo en cada día del rango y con hora solo en el inicio", () => {
    const grouped = groupItemsByDay([
      {
        id: "seminario",
        inicio: "2026-02-27T12:00:00.000Z",
        fin: "2026-03-02T12:00:00.000Z",
        todoElDia: true,
      },
      {
        id: "charla",
        inicio: "2026-03-08T23:00:00.000Z",
        fin: null,
        todoElDia: false,
      },
    ]);

    expect(grouped.get("2026-02-27")?.map((item) => item.id)).toEqual([
      "seminario",
    ]);
    expect(grouped.get("2026-02-28")?.map((item) => item.id)).toEqual([
      "seminario",
    ]);
    expect(grouped.get("2026-03-02")?.map((item) => item.id)).toEqual([
      "seminario",
    ]);
    expect(grouped.has("2026-03-03")).toBe(false);
    expect(grouped.get("2026-03-08")?.map((item) => item.id)).toEqual([
      "charla",
    ]);
  });

  it("los items de día completo van primero dentro del día", () => {
    const grouped = groupItemsByDay([
      {
        id: "tarde",
        inicio: "2026-03-01T21:00:00.000Z",
        fin: null,
        todoElDia: false,
      },
      {
        id: "rango",
        inicio: "2026-03-01T12:00:00.000Z",
        fin: "2026-03-01T15:00:00.000Z",
        todoElDia: true,
      },
    ]);

    expect(grouped.get("2026-03-01")?.map((item) => item.id)).toEqual([
      "rango",
      "tarde",
    ]);
  });
});

describe("formatDayRangeLabel", () => {
  it("rango dentro del mismo mes", () => {
    expect(formatDayRangeLabel("2026-02-15", "2026-02-24")).toBe("15 al 24/02");
  });

  it("rango que cruza de mes", () => {
    expect(formatDayRangeLabel("2026-02-27", "2026-03-03")).toBe(
      "27/02 al 03/03",
    );
  });

  it("rango que cruza de año incluye el año", () => {
    expect(formatDayRangeLabel("2026-12-28", "2027-01-05")).toBe(
      "28/12/26 al 05/01/27",
    );
  });
});

describe("defaultSelectedKeyForMonth", () => {
  it("usa hoy si cae en el mes visible", () => {
    expect(defaultSelectedKeyForMonth(2026, 2, "2026-03-15")).toBe(
      "2026-03-15",
    );
  });

  it("si no, arranca en el día 1 del mes visible", () => {
    expect(defaultSelectedKeyForMonth(2026, 3, "2026-03-15")).toBe(
      "2026-04-01",
    );
  });
});

describe("monthRefFromKey", () => {
  it("convierte una clave YYYY-MM-DD en año y mes 0-11", () => {
    expect(monthRefFromKey("2026-03-15")).toEqual({ year: 2026, month: 2 });
    expect(monthRefFromKey("2026-12-31")).toEqual({ year: 2026, month: 11 });
  });
});
