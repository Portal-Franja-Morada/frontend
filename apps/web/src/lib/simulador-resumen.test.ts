import { describe, expect, it } from "vitest";
import { simuladorResponse } from "../components/simulador/simulador-fixtures";
import { resumenDelSimulador } from "./simulador-resumen";

describe("resumenDelSimulador", () => {
  it("arma plan, fecha, recomendación, conteos y disclaimer", () => {
    expect(resumenDelSimulador(simuladorResponse(), "Contador")).toBe(
      [
        "Simulador de pase de plan · Contador",
        "Plan 2015 → Plan 2026",
        "Fecha evaluada: Febrero 2027",
        "Recomendación: Esperá",
        "Reconocidas: 0 · Parciales y con taller: 0 · Sin reconocer: 0",
        "Disclaimer de prueba",
      ].join("\n"),
    );
  });
});
