import { cn } from "../lib/utils";
import type { FieldError as FieldErrorData } from "../lib/field-errors";

export const fieldErrorClassName =
  "border-franja-error focus:border-franja-error focus:ring-2 focus:ring-franja-error/30";

type FieldErrorProps = {
  errors: FieldErrorData[];
  id: string;
  /** Para avisos que pueden aparecer sin mover el foco. */
  announce?: boolean;
  /** Reemplaza el margen superior por defecto (`mt-2`). */
  className?: string;
};

/**
 * Texto del error junto al campo. Su id es `${id}-error`: el campo lo conecta
 * con `fieldErrorProps`. Sin `announce` no lleva `role="alert"`, para que no
 * se anuncie dos veces cuando hay un `ValidationSummary`.
 */
export function FieldError({
  errors,
  id,
  announce,
  className,
}: FieldErrorProps) {
  const error = errors.find((item) => item.id === id);
  return error ? (
    <p
      id={`${id}-error`}
      className={cn("mt-2 text-sm text-franja-error", className)}
      role={announce ? "alert" : undefined}
    >
      {error.message}
    </p>
  ) : null;
}
