export type PostFormFields = {
  titulo: string;
  cuerpo: string;
  imagenUrl: string | null;
  imagenPublicId: string | null;
};

/** Un texto con solo espacios cuenta como vacío. */
function normalizeText(value: string): string {
  return value.trim() === "" ? "" : value;
}

function normalizeRef(value: string | null): string | null {
  return value === "" ? null : value;
}

/** Compara campo por campo el formulario actual contra el estado inicial. */
export function isPostFormDirty(
  current: PostFormFields,
  initial: PostFormFields,
): boolean {
  return (
    normalizeText(current.titulo) !== normalizeText(initial.titulo) ||
    normalizeText(current.cuerpo) !== normalizeText(initial.cuerpo) ||
    normalizeRef(current.imagenUrl) !== normalizeRef(initial.imagenUrl) ||
    normalizeRef(current.imagenPublicId) !==
      normalizeRef(initial.imagenPublicId)
  );
}
