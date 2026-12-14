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

/** Resuelve el texto visible de un código; si no hay nombre, devuelve el código. */
export function resolveMateriaDisplayLabel(
  codigo: string,
  index?: MateriaNombreIndex,
): string {
  const nombre = index?.get(codigo);
  return nombre && nombre.length > 0 ? nombre : codigo;
}

/** Une etiquetas por código; sin nombre en el índice usa el código como último recurso. */
export function formatCodigosComoNombres(
  codigos: ReadonlyArray<string>,
  index: MateriaNombreIndex,
): string {
  return codigos
    .map((codigo) => resolveMateriaDisplayLabel(codigo, index))
    .join(" · ");
}
