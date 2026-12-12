import type { SimuladorMesEvaluado } from "../types/simulador";

// Los valores salen del contrato del backend (SimuladorQuerySchema): el mes
// evaluado es 2, 7 o 12 y el año va de 2027 a 2031. Las etiquetas son texto de
// la interfaz, no del backend.
export const SIMULADOR_MESES: { value: SimuladorMesEvaluado; label: string }[] =
  [
    { value: 2, label: "Febrero" },
    { value: 7, label: "Julio" },
    { value: 12, label: "Diciembre" },
  ];

export const SIMULADOR_ANIOS = [2027, 2028, 2029, 2030, 2031] as const;

export const SIMULADOR_DEFAULT_ANIO = 2027;
export const SIMULADOR_DEFAULT_MES: SimuladorMesEvaluado = 2;

export function parseSimuladorAnio(raw: string | null): number {
  const value = Number(raw);
  return (SIMULADOR_ANIOS as readonly number[]).includes(value)
    ? value
    : SIMULADOR_DEFAULT_ANIO;
}

export function parseSimuladorMes(raw: string | null): SimuladorMesEvaluado {
  const value = Number(raw);
  return (
    SIMULADOR_MESES.find((m) => m.value === value)?.value ??
    SIMULADOR_DEFAULT_MES
  );
}

export function simuladorMesLabel(mes: SimuladorMesEvaluado): string {
  return SIMULADOR_MESES.find((m) => m.value === mes)?.label ?? String(mes);
}
