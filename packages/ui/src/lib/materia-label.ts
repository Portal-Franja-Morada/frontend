export type MateriaLabelInput = {
  codigo: string;
  nombre: string;
};

export type FormatMateriaLabelOptions = {
  showCodigo?: boolean;
};

/** Texto visible de una materia. Por defecto solo el nombre (portal y landing). */
export function formatMateriaLabel(
  materia: MateriaLabelInput,
  options: FormatMateriaLabelOptions = {},
): string {
  const showCodigo = options.showCodigo ?? false;
  if (showCodigo) {
    return `${materia.codigo} · ${materia.nombre}`;
  }
  return materia.nombre;
}

export function materiaNombreEnLista(
  codigo: string,
  materias: ReadonlyArray<MateriaLabelInput>,
): string | null {
  return materias.find((m) => m.codigo === codigo)?.nombre ?? null;
}

export type MateriaNombreIndex = ReadonlyMap<string, string>;

export function buildMateriaNombreIndex(
  materias: ReadonlyArray<MateriaLabelInput>,
): MateriaNombreIndex {
  return new Map(materias.map((m) => [m.codigo, m.nombre]));
}

/** Une nombres resueltos; omite códigos sin nombre en el índice. */
export function formatCodigosComoNombres(
  codigos: ReadonlyArray<string>,
  index: MateriaNombreIndex,
): string {
  return codigos
    .map((codigo) => index.get(codigo))
    .filter((nombre): nombre is string => nombre != null && nombre.length > 0)
    .join(" · ");
}
