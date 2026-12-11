import { ApiError, isNetworkError } from "./api";
import type { FieldError } from "./form-validation";

/** Campo del body de la API → control del formulario. */
type SaveFieldMap = Record<string, { id: string; label: string }>;

export const EVENT_SAVE_FIELDS: SaveFieldMap = {
  titulo: { id: "event-title", label: "título" },
  descripcion: { id: "event-description", label: "descripción" },
  lugar: { id: "event-place", label: "lugar" },
  inicio: { id: "event-time-start", label: "fecha y hora de inicio" },
  fin: { id: "event-time-end", label: "hora de fin" },
  imagenUrl: { id: "event-image", label: "imagen" },
  imagenPublicId: { id: "event-image", label: "imagen" },
};

export const POST_SAVE_FIELDS: SaveFieldMap = {
  titulo: { id: "post-title", label: "título" },
  resumen: { id: "post-body", label: "cuerpo de la novedad" },
  cuerpo: { id: "post-body", label: "cuerpo de la novedad" },
  imagenUrl: { id: "post-image", label: "imagen" },
  imagenPublicId: { id: "post-image", label: "imagen" },
};

export const IMAGE_UPLOAD_FAILED =
  "No guardamos nada porque no se pudo subir la imagen.";
export const GALLERY_UPLOAD_FAILED =
  "No guardamos nada porque no se pudo subir una imagen de la galería.";

export type SaveFailure = {
  /** Aviso junto a los botones. */
  message: string;
  /** Detalle junto a cada campo que la API rechazó. */
  fields: FieldError[];
};

/** `body.titulo: …; body.fin: …` → ["titulo", "fin"]. */
function rejectedKeys(message: string): string[] {
  const keys = new Set<string>();
  for (const match of message.matchAll(/body\.(\w+)/g)) {
    keys.add(match[1]!);
  }
  return [...keys];
}

/**
 * Qué le decimos al usuario cuando falla un guardado. Los textos de
 * VALIDATION_ERROR vienen de Zod (técnicos, en inglés): de ahí solo se toma
 * qué campos rechazó, y el mensaje lo escribimos acá.
 */
export function describeSaveFailure(
  error: unknown,
  fieldMap: SaveFieldMap,
): SaveFailure {
  if (isNetworkError(error)) {
    return {
      message:
        "No pudimos conectarnos con el servidor y no guardamos nada. Revisá tu conexión y probá de nuevo: lo que cargaste sigue acá.",
      fields: [],
    };
  }

  if (error instanceof ApiError) {
    if (error.code === "VALIDATION_ERROR") {
      const fields: FieldError[] = [];
      for (const key of rejectedKeys(error.message)) {
        const field = fieldMap[key];
        if (field && !fields.some((item) => item.id === field.id)) {
          fields.push({
            id: field.id,
            label: field.label,
            message:
              "El servidor no aceptó este dato. Revisalo y probá de nuevo.",
          });
        }
      }
      const detail = fields.length
        ? ` Revisá: ${fields.map((field) => field.label).join(", ")}.`
        : "";
      return {
        message: `El servidor no aceptó los datos y no guardamos nada.${detail}`,
        fields,
      };
    }
    if (error.status === 401) {
      return {
        message:
          "Tu sesión venció y no guardamos nada. Iniciá sesión de nuevo para continuar.",
        fields: [],
      };
    }
    if (error.status >= 500 || error.code === "HTTP_ERROR") {
      return {
        message:
          "El servidor tuvo un problema y no guardamos los cambios. Probá de nuevo en unos minutos.",
        fields: [],
      };
    }
    return { message: error.message, fields: [] };
  }

  return {
    message: "No pudimos guardar los cambios. Probá de nuevo.",
    fields: [],
  };
}
