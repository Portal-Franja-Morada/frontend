import { describe, expect, it } from "vitest";
import { formatDateArgentina, formatDateOnly } from "./dates";

describe("formatDateOnly", () => {
  it("arma dd/mm/yyyy sin correr el día", () => {
    expect(formatDateOnly("2024-07-10")).toBe("10/07/2024");
    expect(formatDateOnly("2025-01-01")).toBe("01/01/2025");
  });

  it("devuelve el texto tal cual si no tiene formato YYYY-MM-DD", () => {
    expect(formatDateOnly("10/07/2024")).toBe("10/07/2024");
    expect(formatDateOnly("algo raro")).toBe("algo raro");
    expect(formatDateOnly("2024-07-10T00:00:00Z")).toBe("2024-07-10T00:00:00Z");
    expect(formatDateOnly("")).toBe("");
  });
});

describe("formatDateArgentina (instantes)", () => {
  it("conserva el comportamiento actual para un ISO con Z", () => {
    expect(formatDateArgentina("2024-07-10T00:00:00Z")).toBe("09/07/2024");
    expect(formatDateArgentina("2024-07-10T12:00:00Z")).toBe("10/07/2024");
  });

  it("respeta un instante con offset -03:00", () => {
    expect(formatDateArgentina("2024-07-10T03:00:00-03:00")).toBe("10/07/2024");
    expect(formatDateArgentina("2024-07-10T23:30:00-03:00")).toBe("10/07/2024");
  });
});
