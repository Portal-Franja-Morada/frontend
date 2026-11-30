import { describe, expect, it } from "vitest";
import {
  DEMO_IMPORT_RESULT,
  isPadronImportResult,
  validatePadronFile,
} from "./padron-api";

describe("validatePadronFile", () => {
  it("acepta csv y xlsx", () => {
    expect(
      validatePadronFile(new File([""], "padron.csv", { type: "text/csv" })),
    ).toBeNull();
    expect(
      validatePadronFile(
        new File([""], "padron.xlsx", {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
      ),
    ).toBeNull();
  });

  it("rechaza xls, pdf y archivos grandes", () => {
    expect(
      validatePadronFile(
        new File([""], "padron.xls", { type: "application/vnd.ms-excel" }),
      ),
    ).toMatch(/Formato no soportado/);
    expect(
      validatePadronFile(
        new File([""], "padron.pdf", { type: "application/pdf" }),
      ),
    ).toMatch(/Formato no soportado/);
    expect(
      validatePadronFile(
        new File([new ArrayBuffer(6 * 1024 * 1024)], "grande.xlsx", {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
      ),
    ).toMatch(/5 MB/);
  });
});

describe("isPadronImportResult", () => {
  it("valida el resultado completo con warnings", () => {
    expect(isPadronImportResult(DEMO_IMPORT_RESULT)).toBe(true);
  });

  it("rechaza respuestas sin warnings o con filas inválidas", () => {
    expect(isPadronImportResult(null)).toBe(false);
    expect(
      isPadronImportResult({ ...DEMO_IMPORT_RESULT, warnings: undefined }),
    ).toBe(false);
    expect(
      isPadronImportResult({
        ...DEMO_IMPORT_RESULT,
        warnings: [{ fila: "2", motivo: "x" }],
      }),
    ).toBe(false);
  });
});
