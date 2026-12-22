import { cn } from "../lib/utils";
import { focusField, type FieldError } from "../lib/field-errors";

type ValidationSummaryProps = {
  errors: FieldError[];
  /** Por defecto, "Revisá los campos". */
  title?: string;
  className?: string;
};

/**
 * Resumen de errores de un formulario: una lista de enlaces, uno por campo
 * inválido, que llevan el foco a ese campo. Es la única región `role="alert"`
 * del formulario: los mensajes junto a cada campo no se anuncian aparte.
 */
export function ValidationSummary({
  errors,
  title = "Revisá los campos",
  className,
}: ValidationSummaryProps) {
  if (errors.length === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg border border-franja-error/30 bg-franja-rose px-4 py-3",
        className,
      )}
    >
      <p className="text-sm font-bold text-franja-dark">{title}</p>
      <ul className="mt-2 space-y-1">
        {errors.map((error) => (
          <li key={error.id}>
            <a
              href={`#${error.id}`}
              onClick={(event) => {
                event.preventDefault();
                focusField(error.id);
              }}
              className="text-sm font-bold text-franja-error underline"
            >
              {error.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
