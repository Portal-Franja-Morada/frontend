/** URL de la app estudiantil (otro origin en dev). */
export function getWebAppUrl(): string {
  const raw = import.meta.env.VITE_WEB_URL?.trim();
  if (raw) {
    return raw.replace(/\/$/, "");
  }
  if (import.meta.env.DEV) {
    return "http://localhost:5174";
  }
  return "/";
}
