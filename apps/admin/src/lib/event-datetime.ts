const ARGENTINA_TZ = "America/Argentina/Buenos_Aires";
const ARGENTINA_OFFSET = "-03:00";

export function argentinaLocalToIso(date: string, time: string): string {
  return `${date}T${time}:00${ARGENTINA_OFFSET}`;
}

/** Arranque del día completo: 00:00 en hora argentina. */
export function argentinaDayStartIso(dateKey: string): string {
  return `${dateKey}T00:00:00${ARGENTINA_OFFSET}`;
}

/** Fin del día completo: 23:59:59.999 en hora argentina (el día es inclusivo). */
export function argentinaDayEndIso(dateKey: string): string {
  return `${dateKey}T23:59:59.999${ARGENTINA_OFFSET}`;
}

export function isoToArgentinaDate(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: ARGENTINA_TZ,
  }).format(new Date(iso));
}

export function isoToArgentinaTime(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: ARGENTINA_TZ,
  }).formatToParts(new Date(iso));
  const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour}:${minute}`;
}

const MINUTES_PER_DAY = 24 * 60;

function toMinutes(time: string): number | null {
  const match = /^(\d{2}):(\d{2})/.exec(time);
  if (!match) {
    return null;
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Misma hora de inicio y de fin: no es un evento de 24 h, es un error de carga. */
export function isFinEqualInicio(horaInicio: string, horaFin: string): boolean {
  const start = toMinutes(horaInicio);
  const end = toMinutes(horaFin);
  return start !== null && end !== null && start === end;
}

/** Un fin menor que el inicio se entiende como "termina al día siguiente". */
export function endsNextDay(horaInicio: string, horaFin: string): boolean {
  const start = toMinutes(horaInicio);
  const end = toMinutes(horaFin);
  return start !== null && end !== null && end < start;
}

/** Duración en minutos, o `null` si falta una hora o son iguales. */
export function eventDurationMinutes(
  horaInicio: string,
  horaFin: string,
): number | null {
  const start = toMinutes(horaInicio);
  const end = toMinutes(horaFin);
  if (start === null || end === null || start === end) {
    return null;
  }
  return (end - start + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours && rest) {
    return `${hours} h ${rest} min`;
  }
  return hours ? `${hours} h` : `${rest} min`;
}

/** Suma un día a una fecha `YYYY-MM-DD` sin pasar por la zona horaria local. */
export function addOneDay(date: string): string {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1))
    .toISOString()
    .slice(0, 10);
}

/** ISO del fin; si cruza la medianoche, cae en la fecha siguiente. */
export function argentinaEndIso(
  fecha: string,
  horaInicio: string,
  horaFin: string,
): string {
  const endDate = endsNextDay(horaInicio, horaFin) ? addOneDay(fecha) : fecha;
  return argentinaLocalToIso(endDate, horaFin);
}
