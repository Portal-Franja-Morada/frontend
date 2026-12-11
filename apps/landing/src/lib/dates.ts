const ARGENTINA_TZ = "America/Argentina/Buenos_Aires";

export function formatEventDay(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    timeZone: ARGENTINA_TZ,
  }).format(new Date(iso));
}

export function formatEventMonth(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    month: "short",
    timeZone: ARGENTINA_TZ,
  })
    .format(new Date(iso))
    .replace(/\./g, "")
    .toUpperCase();
}

export function formatEventTime(iso: string): string {
  const time = new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: ARGENTINA_TZ,
  }).format(new Date(iso));
  return `${time} h`;
}

export function formatNewsCategory(publicadoAt: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: ARGENTINA_TZ,
  })
    .format(new Date(publicadoAt))
    .replace(/\./g, "")
    .toUpperCase();
}

export function formatEventMonthYear(iso: string): string {
  const year = new Intl.DateTimeFormat("es-AR", {
    year: "numeric",
    timeZone: ARGENTINA_TZ,
  }).format(new Date(iso));
  return `${formatEventMonth(iso)} ${year}`;
}

export function formatEventTimeRange(
  inicio: string,
  fin: string | null,
): string {
  const start = formatEventTime(inicio).replace(/ h$/, "");
  if (!fin) {
    return `${start} h`;
  }
  const end = formatEventTime(fin).replace(/ h$/, "");
  return `${start} a ${end} h`;
}

/** Texto que usa también el admin cuando un evento cruza la medianoche. */
export const ENDS_NEXT_DAY_LABEL = "Termina el día siguiente";

function argentinaDay(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: ARGENTINA_TZ,
  }).format(new Date(iso));
}

/**
 * El fin cae en otro día que el inicio, en hora de Argentina. Se comparan las
 * fechas completas (la API ya manda la del fin), así que cubre cambios de mes
 * y de año.
 */
export function endsNextDay(inicio: string, fin: string | null): boolean {
  if (!fin) {
    return false;
  }
  return argentinaDay(fin) !== argentinaDay(inicio);
}

export function formatEventDateLong(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: ARGENTINA_TZ,
  }).format(new Date(iso));
}

export function formatPostDateLong(publicadoAt: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: ARGENTINA_TZ,
  })
    .format(new Date(publicadoAt))
    .toUpperCase();
}
