import type { FieldError as FieldErrorData } from "../lib/form-validation";

export const fieldErrorClassName =
  "border-franja-error focus:border-franja-error focus:ring-2 focus:ring-franja-error/30";

type FieldErrorProps = {
  errors: FieldErrorData[];
  id: string;
  /** Para avisos que pueden aparecer sin mover el foco. */
  announce?: boolean;
};

export function FieldError({ errors, id, announce }: FieldErrorProps) {
  const error = errors.find((item) => item.id === id);
  return error ? (
    <p
      id={`${id}-error`}
      className="mt-2 text-sm text-franja-error"
      role={announce ? "alert" : undefined}
    >
      {error.message}
    </p>
  ) : null;
}

export function hasFieldError(errors: FieldErrorData[], id: string) {
  return errors.some((item) => item.id === id);
}

/** `describedBy`: id de otro texto que describe el campo (por ejemplo, su contador). */
export function fieldErrorProps(
  errors: FieldErrorData[],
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
