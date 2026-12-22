export type FieldError = {
  /** id del control que recibe el foco. */
  id: string;
  /** Nombre del campo en el resumen. */
  label: string;
  /** Mensaje junto al campo. */
  message: string;
};

export function hasFieldError(errors: FieldError[], id: string): boolean {
  return errors.some((item) => item.id === id);
}

/** `describedBy`: id de otro texto que describe el campo (por ejemplo, su contador). */
export function fieldErrorProps(
  errors: FieldError[],
  id: string,
  describedBy?: string,
) {
  const invalid = hasFieldError(errors, id);
  const ids = [invalid ? `${id}-error` : undefined, describedBy]
    .filter(Boolean)
    .join(" ");
  return {
    "aria-invalid": invalid,
    "aria-describedby": ids || undefined,
  };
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
