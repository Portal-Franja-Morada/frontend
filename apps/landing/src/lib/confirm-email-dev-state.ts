export type ConfirmEmailDevState =
  "cargando" | "reenviado" | "error-reenvio" | "error";

const DEV_STATES: ConfirmEmailDevState[] = [
  "cargando",
  "reenviado",
  "error-reenvio",
  "error",
];

export function readConfirmEmailDevState(): ConfirmEmailDevState | null {
  if (!import.meta.env.DEV) {
    return null;
  }
  const value = new URLSearchParams(window.location.search).get("estado");
  if (!value) {
    return null;
  }
  return DEV_STATES.includes(value as ConfirmEmailDevState)
    ? (value as ConfirmEmailDevState)
    : null;
}
