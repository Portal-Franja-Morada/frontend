import { useMemo } from "react";
import "../styles/password-meter.css";
import {
  PASSWORD_RULES,
  passwordRulesAnnouncement,
  passwordRulesMet,
  passwordStrength,
  type PasswordStrength,
} from "../lib/password-strength";

const STRENGTH_LABEL: Record<Exclude<PasswordStrength, "vacia">, string> = {
  debil: "Débil",
  aceptable: "Aceptable",
  fuerte: "Fuerte",
};

function RuleIcon({ met }: { met: boolean }) {
  return (
    <svg
      className="size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        className={met ? undefined : "text-franja-border"}
      />
      {met ? <path d="m8 12.5 2.8 2.8L16 9.8" /> : null}
    </svg>
  );
}

export function PasswordRules({ password }: { password: string }) {
  const met = passwordRulesMet(password);
  const strength = passwordStrength(password);

  // El anuncio solo cambia cuando cambia el conjunto de reglas cumplidas,
  // no en cada tecla.
  const announcement = useMemo(
    () =>
      passwordRulesAnnouncement({ longitud: met.longitud, numero: met.numero }),
    [met.longitud, met.numero],
  );

  if (strength === "vacia") {
    return null;
  }

  return (
    <div className="space-y-2">
      <ul className="space-y-1">
        {PASSWORD_RULES.map((rule) => (
          <li
            key={rule.id}
            className={`flex items-center gap-2 text-[13px] ${
              met[rule.id] ? "text-franja-morada" : "text-franja-muted"
            }`}
          >
            <RuleIcon met={met[rule.id]} />
            <span>{rule.label}</span>
            <span className="sr-only">
              {met[rule.id] ? "cumplido" : "pendiente"}
            </span>
          </li>
        ))}
      </ul>

      <div
        className="flex items-center gap-3"
        role="group"
        aria-label="Fuerza de la contraseña"
      >
        <div
          className="password-meter h-1 flex-1 overflow-hidden rounded-full bg-franja-border"
          aria-hidden="true"
        >
          <div className="password-meter__fill" data-strength={strength} />
        </div>
        <span className="text-[13px] text-franja-muted">
          {STRENGTH_LABEL[strength]}
        </span>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

/** Contenido del botón de guardar una vez que el guardado salió bien. */
export function SavedLabel() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        className="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
      Listo
    </span>
  );
}
