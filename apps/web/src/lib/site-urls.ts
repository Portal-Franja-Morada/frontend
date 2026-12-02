/** URL del panel de administración (otro origin en dev). */
export function getAdminAppUrl(): string {
  const raw = import.meta.env.VITE_ADMIN_URL?.trim();
  if (raw) {
    return raw.replace(/\/$/, "");
  }
  if (import.meta.env.DEV) {
    return "http://localhost:5173";
  }
  return "/";
}
