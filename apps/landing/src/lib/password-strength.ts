export type PasswordRuleId = "longitud" | "numero";

export const PASSWORD_RULES: { id: PasswordRuleId; label: string }[] = [
  { id: "longitud", label: "Al menos 8 caracteres" },
  { id: "numero", label: "Al menos un número" },
];

export function passwordRulesMet(
  password: string,
): Record<PasswordRuleId, boolean> {
  return {
    longitud: password.length >= 8,
    numero: /\d/.test(password),
  };
}

export type PasswordStrength = "vacia" | "debil" | "aceptable" | "fuerte";

/** Estimación visual: nunca habilita ni bloquea el guardado. */
export function passwordStrength(password: string): PasswordStrength {
  if (password.length === 0) {
    return "vacia";
  }
  const met = passwordRulesMet(password);
  if (!met.longitud || !met.numero) {
    return "debil";
  }
  return password.length >= 12 ? "fuerte" : "aceptable";
}

/** Texto del anuncio para lectores de pantalla, según las reglas cumplidas. */
export function passwordRulesAnnouncement(
  met: Record<PasswordRuleId, boolean>,
): string {
  const missing = PASSWORD_RULES.filter((rule) => !met[rule.id]);
  if (missing.length === 0) {
    return "La contraseña cumple los 2 requisitos.";
  }
  if (missing.length === PASSWORD_RULES.length) {
    return "Faltan los 2 requisitos.";
  }
  const label = missing[0].label.toLowerCase();
  return `Falta 1 requisito: ${label}.`;
}
