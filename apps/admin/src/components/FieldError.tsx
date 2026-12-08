import type { FieldError as FieldErrorData } from "../lib/form-validation";

export const fieldErrorClassName =
  "border-franja-error focus:border-franja-error focus:ring-2 focus:ring-franja-error/30";

type FieldErrorProps = {
  errors: FieldErrorData[];
  id: string;
};

export function FieldError({ errors, id }: FieldErrorProps) {
  const error = errors.find((item) => item.id === id);
  return error ? (
    <p id={`${id}-error`} className="mt-2 text-sm text-franja-error">
      {error.message}
    </p>
  ) : null;
}

export function hasFieldError(errors: FieldErrorData[], id: string) {
  return errors.some((item) => item.id === id);
}

export function fieldErrorProps(errors: FieldErrorData[], id: string) {
  const invalid = hasFieldError(errors, id);
  return {
    "aria-invalid": invalid,
    "aria-describedby": invalid ? `${id}-error` : undefined,
  };
}
