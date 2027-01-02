/**
 * Calendario de mes: grilla de 42 celdas (lunes primero), rango ISO del mes y
 * agrupación de eventos por día.
 *
 * Portado de la lógica pura del calendario interno de estudio rocchia
 * (`lib/calendar/month.ts`), con dos cambios deliberados:
 * 1. El rango del mes se expresa con el offset fijo de Argentina (`-03:00`) y es
 *    semiabierto `[desde, hasta)`, para consultar la API sin depender de la zona
 *    horaria del navegador.
 * 2. Los eventos se agrupan por día calendario de `America/Argentina/Buenos_Aires`,
 *    no por la fecha local del browser.
 */

const ARGENTINA_TZ = "America/Argentina/Buenos_Aires";
const ARGENTINA_OFFSET = "-03:00";

export const MONTHS_FULL_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

export const WEEKDAYS_ES = [
  "Lun",
  "Mar",
  "Mié",
  "Jue",
  "Vie",
  "Sáb",
  "Dom",
] as const;

export type MonthCell = {
  /** Fecha civil de la celda (los getters locales devuelven el día de la grilla). */
  date: Date;
  /** `YYYY-MM-DD` de la fecha civil. */
  key: string;
  /** Número de día del mes. */
  day: number;
  inMonth: boolean;
};

/** `month` es 0-11, como en `Date`. */
export type MonthRef = {
  year: number;
  month: number;
};

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Clave `YYYY-MM-DD` de una fecha civil (no usar con instantes ISO: ver `argentinaDayKey`). */
export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Fecha civil local de una clave `YYYY-MM-DD`. */
export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

export function isValidDateKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) {
    return false;
  }
  return formatDateKey(parseDateKey(key)) === key;
}

/** Fecha civil (medianoche local) del día `1` del mes. `month` es 0-11. */
export function firstDayOfMonth({ year, month }: MonthRef): Date {
  return new Date(year, month, 1);
}

export function shiftMonth(
  year: number,
  month: number,
  delta: number,
): MonthRef {
  const shifted = new Date(year, month + delta, 1);
  return { year: shifted.getFullYear(), month: shifted.getMonth() };
}

export function monthLabel(year: number, month: number): string {
  return `${MONTHS_FULL_ES[month]} ${year}`;
}

/** `month` es 0-11. El rango es semiabierto `[desde, hasta)` en hora de Argentina. */
export function monthRangeIso(
  year: number,
  month: number,
): {
  desde: string;
  hasta: string;
} {
  const next = shiftMonth(year, month, 1);
  return {
    desde: `${year}-${pad2(month + 1)}-01T00:00:00${ARGENTINA_OFFSET}`,
    hasta: `${next.year}-${pad2(next.month + 1)}-01T00:00:00${ARGENTINA_OFFSET}`,
  };
}

/** Grilla de 42 celdas del mes, con lunes como primer día de la semana. */
export function buildMonthGrid(year: number, month: number): MonthCell[] {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);
  const cells: MonthCell[] = [];

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    cells.push({
      date,
      key: formatDateKey(date),
      day: date.getDate(),
      inMonth: date.getMonth() === month,
    });
  }

  return cells;
}

/** Clave `YYYY-MM-DD` del día calendario argentino de un instante ISO. */
export function argentinaDayKey(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: ARGENTINA_TZ,
  }).format(new Date(iso));
  return parts;
}

export function todayKeyInArgentina(now: Date = new Date()): string {
  return argentinaDayKey(now.toISOString());
}

/** Año y mes (0-11) de una clave `YYYY-MM-DD`. */
export function monthRefFromKey(key: string): MonthRef {
  const [year, month] = key.split("-").map(Number);
  return { year: year ?? 1970, month: (month ?? 1) - 1 };
}

/**
 * Día que se muestra seleccionado al abrir un mes: hoy si cae en el mes visible,
 * si no el día 1.
 */
export function defaultSelectedKeyForMonth(
  year: number,
  month: number,
  todayKey: string = todayKeyInArgentina(),
): string {
  const today = monthRefFromKey(todayKey);
  if (today.year === year && today.month === month) {
    return todayKey;
  }
  return formatDateKey(firstDayOfMonth({ year, month }));
}

export type CalendarEventLike = {
  inicio: string;
};

function argentinaTime(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: ARGENTINA_TZ,
  }).format(new Date(iso));
}

/** “20:00 h” o “20:00 a 22:30 h”, siempre en hora de Argentina. */
export function formatTimeRange(inicio: string, fin: string | null): string {
  const start = argentinaTime(inicio);
  if (!fin) {
    return `${start} h`;
  }
  return `${start} a ${argentinaTime(fin)} h`;
}

/**
 * “domingo, 8 de marzo” para una clave `YYYY-MM-DD`. Se formatea como fecha
 * civil en UTC para que el resultado no dependa de la zona del browser.
 */
export function formatDayLabel(key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1)));
}

/**
 * Agrupa eventos por día argentino de `inicio`, ordenados por hora dentro de
 * cada día. Un evento que cruza la medianoche queda en el día en que empieza.
 */
export function groupEventsByDay<T extends CalendarEventLike>(
  events: readonly T[],
): Map<string, T[]> {
  const byDay = new Map<string, T[]>();
  const sorted = [...events].sort(
    (a, b) => Date.parse(a.inicio) - Date.parse(b.inicio),
  );

  for (const event of sorted) {
    const key = argentinaDayKey(event.inicio);
    const bucket = byDay.get(key);
    if (bucket) {
      bucket.push(event);
    } else {
      byDay.set(key, [event]);
    }
  }

  return byDay;
}

/** Ítem del calendario que puede ocupar un rango de días (día completo). */
export type CalendarItemLike = {
  inicio: string;
  fin: string | null;
  todoElDia: boolean;
};

/**
 * Claves `YYYY-MM-DD` (día argentino) que el ítem ocupa: con hora, solo el día
 * de `inicio`; día completo, todos los días de `inicio` a `fin` (inclusive; si
 * `fin` es null o anterior, un solo día).
 */
export function coveredDayKeys(item: CalendarItemLike): string[] {
  const start = argentinaDayKey(item.inicio);
  if (!item.todoElDia) {
    return [start];
  }
  const end = argentinaDayKey(item.fin ?? item.inicio);
  if (end <= start) {
    return [start];
  }
  const keys: string[] = [];
  const cursor = parseDateKey(start);
  while (formatDateKey(cursor) <= end) {
    keys.push(formatDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys;
}

/**
 * Agrupa ítems por cada día que ocupan (ver `coveredDayKeys`). Dentro de cada
 * día van primero los de día completo y después los que tienen hora, por hora
 * de inicio.
 */
export function groupItemsByDay<T extends CalendarItemLike>(
  items: readonly T[],
): Map<string, T[]> {
  const byDay = new Map<string, T[]>();
  const sorted = [...items].sort(
    (a, b) =>
      Number(b.todoElDia) - Number(a.todoElDia) ||
      Date.parse(a.inicio) - Date.parse(b.inicio),
  );

  for (const item of sorted) {
    for (const key of coveredDayKeys(item)) {
      const bucket = byDay.get(key);
      if (bucket) {
        bucket.push(item);
      } else {
        byDay.set(key, [item]);
      }
    }
  }

  return byDay;
}

/**
 * Rango de fechas para el panel del día: “15 al 24/02” dentro del mismo mes,
 * “27/02 al 03/03” si cambia el mes y con año si cambia el año.
 */
export function formatDayRangeLabel(startKey: string, endKey: string): string {
  const [startYear, startMonth, startDay] = startKey.split("-").map(Number);
  const [endYear, endMonth, endDay] = endKey.split("-").map(Number);
  const sameMonth = startYear === endYear && startMonth === endMonth;
  if (sameMonth) {
    return `${pad2(startDay)} al ${pad2(endDay)}/${pad2(startMonth)}`;
  }
  if (startYear === endYear) {
    return `${pad2(startDay)}/${pad2(startMonth)} al ${pad2(endDay)}/${pad2(endMonth)}`;
  }
  return `${pad2(startDay)}/${pad2(startMonth)}/${String(startYear).slice(2)} al ${pad2(endDay)}/${pad2(endMonth)}/${String(endYear).slice(2)}`;
}
