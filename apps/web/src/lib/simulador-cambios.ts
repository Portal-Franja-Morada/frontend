type ConCodigo = { codigo: string };

export type CambiosDeListado = { nuevas: Set<string>; salen: number };

/** Qué materias se sumaron y cuántas salieron respecto del listado anterior. */
export function cambiosDeListado(
  actual: readonly ConCodigo[],
  anterior: readonly ConCodigo[] | undefined,
): CambiosDeListado {
  if (!anterior) return { nuevas: new Set(), salen: 0 };
  const antes = new Set(anterior.map((m) => m.codigo));
  const ahora = new Set(actual.map((m) => m.codigo));
  return {
    nuevas: new Set([...ahora].filter((codigo) => !antes.has(codigo))),
    salen: [...antes].filter((codigo) => !ahora.has(codigo)).length,
  };
}

/** "2 nuevas, 1 que sale". Vacío si no cambió nada. */
export function textoDeCambios({ nuevas, salen }: CambiosDeListado): string {
  const partes: string[] = [];
  if (nuevas.size > 0) {
    partes.push(`${nuevas.size} ${nuevas.size === 1 ? "nueva" : "nuevas"}`);
  }
  if (salen > 0) {
    partes.push(`${salen} ${salen === 1 ? "que sale" : "que salen"}`);
  }
  return partes.join(", ");
}
