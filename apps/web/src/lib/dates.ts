const ARGENTINA_TZ = "America/Argentina/Buenos_Aires";

export function formatDateArgentina(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: ARGENTINA_TZ,
  }).format(new Date(iso));
}

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Fecha de solo día ("YYYY-MM-DD", sin hora) como dd/mm/yyyy. No pasa por Date
 * ni por zona horaria: así el día no se corre. Si el texto no tiene ese
 * formato, lo devuelve tal cual.
 */
export function formatDateOnly(iso: string): string {
  const match = DATE_ONLY.exec(iso);
  if (!match) {
    return iso;
  }
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}
