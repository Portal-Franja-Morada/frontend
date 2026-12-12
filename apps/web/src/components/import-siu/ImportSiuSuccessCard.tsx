import { Link } from "react-router-dom";

type ImportSiuSuccessCardProps = {
  variant: "plan" | "historial";
  careerLine: string;
  summary: string;
  idiomasAcreditados?: string[];
  warnings: string[];
  warningsOpen: boolean;
  onToggleWarnings: () => void;
};

export function labelIdiomaAcreditado(idioma: string): string {
  return `Idioma acreditado: ${idioma}`;
}

export function ImportSiuSuccessCard({
  variant,
  careerLine,
  summary,
  idiomasAcreditados,
  warnings,
  warningsOpen,
  onToggleWarnings,
}: ImportSiuSuccessCardProps) {
  const title =
    variant === "plan"
      ? "¡Listo! Cargamos tu plan"
      : "¡Listo! Sumamos tu historial";

  const idiomas = idiomasAcreditados?.filter(Boolean) ?? [];

  return (
    <div className="space-y-6">
      <p className="text-2xl font-bold text-franja-dark">{title}</p>
      {variant === "plan" ? (
        <p className="text-base text-franja-muted">{careerLine}</p>
      ) : null}
      <p className="text-base text-franja-muted">{summary}</p>

      {idiomas.length > 0 ? (
        <ul className="space-y-2">
          {idiomas.map((idioma) => (
            <li
              key={idioma}
              className="flex items-start gap-2 text-sm font-medium text-franja-dark"
            >
              <CheckIcon className="mt-0.5 shrink-0 text-emerald-600" />
              <span>{labelIdiomaAcreditado(idioma)}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {warnings.length > 0 ? (
        <div className="rounded-lg border border-franja-border p-4">
          <button
            type="button"
            onClick={onToggleWarnings}
            className="flex w-full items-center justify-between gap-3 text-left text-sm font-bold text-franja-morada"
          >
            <span>Revisá esto ({warnings.length})</span>
            <span>{warningsOpen ? "Ocultar ▴" : "Ver ▾"}</span>
          </button>
          <p className="mt-2 text-[13px] leading-snug text-franja-muted">
            Estas filas del PDF no las pudimos interpretar. No tenés que hacer
            ningún trámite: si algo no coincide, avisanos.
          </p>
          {warningsOpen ? (
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-franja-muted">
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <Link
        to={variant === "plan" ? "/mi-carrera" : "/historial"}
        className="inline-flex h-12 items-center justify-center rounded-lg bg-franja-morada px-6 text-sm font-bold text-white"
      >
        {variant === "plan" ? "Ver mi carrera" : "Ver mi historial"}
      </Link>
    </div>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      className={className}
      aria-hidden
    >
      <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5.5 9.25 7.75 11.5 12.5 6.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
