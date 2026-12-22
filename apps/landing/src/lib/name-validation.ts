import type { FieldError } from "@franja/ui/lib/field-errors";

export const NOMBRE_REQUIRED_MESSAGE = "Escribí tu nombre.";
export const APELLIDO_REQUIRED_MESSAGE = "Escribí tu apellido.";

/** Errores en el mismo orden en que aparecen los campos en pantalla. */
export function getNameErrors(
  ids: { nombreId: string; apellidoId: string },
  values: { nombre: string; apellido: string },
): FieldError[] {
  const errors: FieldError[] = [];
  if (!values.nombre.trim()) {
    errors.push({
      id: ids.nombreId,
      label: "nombre",
      message: NOMBRE_REQUIRED_MESSAGE,
    });
  }
  if (!values.apellido.trim()) {
    errors.push({
      id: ids.apellidoId,
      label: "apellido",
      message: APELLIDO_REQUIRED_MESSAGE,
    });
  }
  return errors;
}
