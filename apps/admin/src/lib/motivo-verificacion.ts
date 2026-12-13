export type MotivoVerificacion =
  "dni_no_en_padron" | "nombre_no_coincide" | "declara_no_ser";

const MOTIVO_LABELS: Record<MotivoVerificacion, string> = {
  dni_no_en_padron: "DNI no figura en el padrón",
  nombre_no_coincide: "Nombre no coincide con el padrón",
  declara_no_ser: "Declaró que no es la persona del padrón",
};

export const MOTIVO_DESCONOCIDO = "Motivo de verificación desconocido";

export function formatMotivoVerificacion(motivo: string | null): string {
  if (motivo === null) return "—";
  if (Object.hasOwn(MOTIVO_LABELS, motivo)) {
    return MOTIVO_LABELS[motivo as MotivoVerificacion];
  }
  return MOTIVO_DESCONOCIDO;
}
