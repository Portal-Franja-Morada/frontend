import {
  CUERPO_MAX,
  DESCRIPCION_MAX,
  LUGAR_MAX,
  TITULO_MAX,
} from "./content-limits";
import { isFinEqualInicio } from "./event-datetime";

export type ValidationIntent = "draft" | "publish";

export type FieldError = {
  /** id del control que recibe el foco. */
  id: string;
  /** Nombre del campo en el resumen. */
  label: string;
  /** Mensaje junto al campo. */
  message: string;
};

type EventFields = {
  titulo: string;
  descripcion: string;
  lugar: string;
  fecha: string;
  /** Fin del rango para día completo; vacío = un solo día. */
  hasta: string;
  horaInicio: string;
  horaFin: string;
  todoElDia: boolean;
};

/** Campos del alta rápida desde el calendario: sin imagen ni galería. */
type QuickEventFields = Pick<
  EventFields,
  "titulo" | "fecha" | "hasta" | "horaInicio" | "horaFin" | "todoElDia"
>;

type PostFields = {
  titulo: string;
  cuerpo: string;
};

type ImageRequirement = {
  intent: ValidationIntent;
  hasImage: boolean;
};

function tooLong(
  id: string,
  label: string,
  noun: string,
  max: number,
): FieldError {
  return {
    id,
    label,
    message: `${noun} admite hasta ${max.toLocaleString("es-AR")} caracteres.`,
  };
}

function missingImage(id: string): FieldError {
  return {
    id,
    label: "imagen destacada",
    message: "Elegí una imagen para publicar.",
  };
}

/** Errores en el mismo orden en que aparecen los campos en pantalla. */
export function getEventErrors(
  form: EventFields,
  { intent, hasImage }: ImageRequirement,
): FieldError[] {
  const errors: FieldError[] = [];
  if (!form.titulo.trim()) {
    errors.push({
      id: "event-title",
      label: "título",
      message: "Escribí un título.",
    });
  } else if (form.titulo.trim().length > TITULO_MAX) {
    errors.push(tooLong("event-title", "título", "El título", TITULO_MAX));
  }
  if (!form.fecha) {
    errors.push({
      id: "event-date",
      label: "fecha",
      message: "Elegí una fecha.",
    });
  }
  if (!form.todoElDia) {
    if (!form.horaInicio) {
      errors.push({
        id: "event-time-start",
        label: "hora de inicio",
        message: "Completá la hora de inicio.",
      });
    }
    // Un fin menor que el inicio es válido: el evento termina al día siguiente.
    if (isFinEqualInicio(form.horaInicio, form.horaFin)) {
      errors.push({
        id: "event-time-end",
        label: "hora de fin",
        message: "La hora de fin tiene que ser distinta a la de inicio.",
      });
    }
  } else if (form.hasta && form.hasta < form.fecha) {
    errors.push({
      id: "event-until",
      label: "fecha de fin",
      message:
        "La fecha de fin tiene que ser igual o posterior a la de inicio.",
    });
  }
  if (!form.todoElDia && !form.lugar.trim()) {
    errors.push({
      id: "event-place",
      label: "lugar",
      message: "Indicá el lugar.",
    });
  } else if (form.lugar.trim().length > LUGAR_MAX) {
    errors.push(tooLong("event-place", "lugar", "El lugar", LUGAR_MAX));
  }
  if (intent === "publish" && !hasImage) {
    errors.push(missingImage("event-image"));
  }
  if (!form.todoElDia && !form.descripcion.trim()) {
    errors.push({
      id: "event-description",
      label: "descripción",
      message: "Escribí una descripción.",
    });
  } else if (form.descripcion.trim().length > DESCRIPCION_MAX) {
    errors.push(
      tooLong(
        "event-description",
        "descripción",
        "La descripción",
        DESCRIPCION_MAX,
      ),
    );
  }
  return errors;
}

/** Alta rápida del calendario: pide título, fecha y horas, y nada más. */
export function getQuickEventErrors(form: QuickEventFields): FieldError[] {
  const errors: FieldError[] = [];
  if (!form.titulo.trim()) {
    errors.push({
      id: "event-title",
      label: "título",
      message: "Escribí un título.",
    });
  } else if (form.titulo.trim().length > TITULO_MAX) {
    errors.push(tooLong("event-title", "título", "El título", TITULO_MAX));
  }
  if (!form.fecha) {
    errors.push({
      id: "event-date",
      label: "fecha",
      message: "Elegí una fecha.",
    });
  }
  if (!form.todoElDia) {
    if (!form.horaInicio) {
      errors.push({
        id: "event-time-start",
        label: "hora de inicio",
        message: "Completá la hora de inicio.",
      });
    }
    // Un fin menor que el inicio es válido: el evento termina al día siguiente.
    if (isFinEqualInicio(form.horaInicio, form.horaFin)) {
      errors.push({
        id: "event-time-end",
        label: "hora de fin",
        message: "La hora de fin tiene que ser distinta a la de inicio.",
      });
    }
  } else if (form.hasta && form.hasta < form.fecha) {
    errors.push({
      id: "event-until",
      label: "fecha de fin",
      message:
        "La fecha de fin tiene que ser igual o posterior a la de inicio.",
    });
  }
  return errors;
}

export function getPostErrors(
  form: PostFields,
  { intent, hasImage }: ImageRequirement,
): FieldError[] {
  const errors: FieldError[] = [];
  if (!form.titulo.trim()) {
    errors.push({
      id: "post-title",
      label: "título",
      message: "Escribí un título.",
    });
  } else if (form.titulo.trim().length > TITULO_MAX) {
    errors.push(tooLong("post-title", "título", "El título", TITULO_MAX));
  }
  if (intent === "publish" && !hasImage) {
    errors.push(missingImage("post-image"));
  }
  if (!form.cuerpo.trim()) {
    errors.push({
      id: "post-body",
      label: "cuerpo de la novedad",
      message: "Escribí el cuerpo de la novedad.",
    });
  } else if (form.cuerpo.trim().length > CUERPO_MAX) {
    errors.push(
      tooLong(
        "post-body",
        "cuerpo de la novedad",
        "El cuerpo de la novedad",
        CUERPO_MAX,
      ),
    );
  }
  return errors;
}

export function validationSummary(errors: FieldError[]): string {
  return `Falta corregir: ${errors.map((error) => error.label).join(", ")}.`;
}

/** Lleva la vista y el foco al control; el bloque `data-field` queda visible. */
export function focusField(
  id: string,
  block: ScrollLogicalPosition = "center",
): void {
  const control = document.getElementById(id);
  if (!control) {
    return;
  }
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  (control.closest("[data-field]") ?? control).scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block,
  });
  control.focus({ preventScroll: true });
}
