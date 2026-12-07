export const TURNSTILE_SITE_KEY =
  import.meta.env.PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

export const TURNSTILE_VERIFICATION_ERROR =
  "No pudimos verificar que sos humano. Volvé a marcar la casilla e intentá de nuevo.";

export const TURNSTILE_MISSING_SITE_KEY =
  "Falta la configuración de verificación anti-bot en este entorno.";
