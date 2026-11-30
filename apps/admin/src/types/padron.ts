/**
 * Copiado de `packages/shared/src/padron.ts` (@franja/shared en el repo backend).
 * Mantener en sync cuando cambie el contrato de importación.
 */

export const PADRON_CONSEJO_VALUES = ["elector", "elegible"] as const;
export type PadronConsejo = (typeof PADRON_CONSEJO_VALUES)[number];

export type PadronImportFilaReport = {
  fila: number;
  motivo: string;
};

export type PadronImportResult = {
  insertados: number;
  actualizados: number;
  reverificados: number;
  /** Verificados cuyo nombre o apellido ya no coincide con el padrón: quedan en /admin/pending. */
  diferencias: number;
  errores: PadronImportFilaReport[];
  warnings: PadronImportFilaReport[];
};
