import type { ReactNode } from "react";
import {
  argentinaDayKey,
  buildMonthGrid,
  coveredDayKeys,
  formatDayLabel,
  formatDayRangeLabel,
  formatTimeRange,
  groupItemsByDay,
  monthLabel,
  monthRefFromKey,
  shiftMonth,
  todayKeyInArgentina,
  WEEKDAYS_ES,
} from "../lib/calendar";
import {
  CATEGORIAS_EVENTO,
  categoriaEvento,
  estiloBarraCategoria,
  type CategoriaEvento,
} from "../lib/categorias";
import { cn } from "../lib/utils";

const MAX_CHIPS_PER_DAY = 2;

export type EventCalendarItem = {
  /** Identificador único del evento (slug público o id del admin). */
  key: string;
  titulo: string;
  inicio: string;
  fin: string | null;
  lugar: string;
  href: string;
  /** Texto extra a la derecha del evento en el panel (ej. estado en el admin). */
  badge?: string;
  /** Id de categoría del catálogo (`CATEGORIAS_EVENTO`); desconocido cae en `evento`. */
  categoria: string;
  /** Día completo: se pinta en todos los días del rango `inicio` a `fin`. */
  todoElDia: boolean;
};

export type EventCalendarProps = {
  /** Mes visible. `month` es 0-11, como en `Date`. */
  year: number;
  month: number;
  /** Eventos del mes visible. */
  events: readonly EventCalendarItem[];
  /** Día seleccionado, `YYYY-MM-DD`. */
  selectedKey: string;
  onSelectDay: (key: string) => void;
  onChangeMonth: (year: number, month: number) => void;
  /** Día que se marca como “hoy”. Por defecto, el día argentino actual. */
  todayKey?: string;
  /** Acción extra al pie del panel del día (ej. “Nuevo evento” en el admin). */
  dayAction?: (key: string) => ReactNode;
  emptyDayMessage?: string;
};

const NAV_BUTTON_CLASS =
  "inline-flex h-9 items-center justify-center rounded-lg border border-franja-border bg-white px-3 text-[13px] font-bold text-franja-morada transition-colors hover:bg-franja-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-franja-gold";

function eventCountLabel(count: number): string {
  return count === 1 ? "1 evento" : `${count} eventos`;
}

/** “Todo el día” o “Todo el día · 27/02 al 03/03” según el rango cubierto. */
function etiquetaDiaCompleto(item: EventCalendarItem): string {
  const start = argentinaDayKey(item.inicio);
  const end = argentinaDayKey(item.fin ?? item.inicio);
  if (end <= start) {
    return "Todo el día";
  }
  return `Todo el día · ${formatDayRangeLabel(start, end)}`;
}

/** Etiqueta horaria del panel: rango de fechas si es día completo, si no la hora. */
function etiquetaHoraria(item: EventCalendarItem): string {
  return item.todoElDia
    ? etiquetaDiaCompleto(item)
    : formatTimeRange(item.inicio, item.fin);
}

/**
 * Categorías presentes en el mes visible (algún día que cubren cae dentro del
 * mes), sin duplicados y en el orden del catálogo. Un id desconocido entra por
 * su categoría de fallback (`evento`).
 */
function categoriasDeLaLeyenda(
  events: readonly EventCalendarItem[],
  inMonthKeys: ReadonlySet<string>,
): CategoriaEvento[] {
  const presentIds = new Set<string>();
  for (const item of events) {
    if (!coveredDayKeys(item).some((key) => inMonthKeys.has(key))) {
      continue;
    }
    presentIds.add(item.categoria);
  }

  const legend: CategoriaEvento[] = [];
  const seen = new Set<string>();
  for (const categoria of CATEGORIAS_EVENTO) {
    if (presentIds.has(categoria.id)) {
      legend.push(categoria);
      seen.add(categoria.id);
    }
  }
  for (const id of presentIds) {
    const categoria = categoriaEvento(id);
    if (!seen.has(categoria.id)) {
      legend.push(categoria);
      seen.add(categoria.id);
    }
  }
  return legend;
}

export function EventCalendar({
  year,
  month,
  events,
  selectedKey,
  onSelectDay,
  onChangeMonth,
  todayKey,
  dayAction,
  emptyDayMessage = "No hay eventos este día",
}: EventCalendarProps) {
  const today = todayKey ?? todayKeyInArgentina();
  const cells = buildMonthGrid(year, month);
  const itemsByDay = groupItemsByDay(events);
  const selectedEvents = itemsByDay.get(selectedKey) ?? [];
  const previous = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);
  const todayRef = monthRefFromKey(today);
  const inMonthKeys = new Set(
    cells.filter((cell) => cell.inMonth).map((cell) => cell.key),
  );
  const legend = categoriasDeLaLeyenda(events, inMonthKeys);

  return (
    <section className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <div className="flex-1 rounded-xl border border-franja-border bg-white p-4 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[17px] leading-[24px] font-bold text-franja-dark">
            {monthLabel(year, month)}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Mes anterior"
              className={NAV_BUTTON_CLASS}
              onClick={() => onChangeMonth(previous.year, previous.month)}
            >
              ←
            </button>
            <button
              type="button"
              className={NAV_BUTTON_CLASS}
              onClick={() => onChangeMonth(todayRef.year, todayRef.month)}
            >
              Hoy
            </button>
            <button
              type="button"
              aria-label="Mes siguiente"
              className={NAV_BUTTON_CLASS}
              onClick={() => onChangeMonth(next.year, next.month)}
            >
              →
            </button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-franja-muted"
        >
          {WEEKDAYS_ES.map((weekday) => (
            <span key={weekday}>{weekday}</span>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            const dayItems = itemsByDay.get(cell.key) ?? [];
            const isSelected = cell.key === selectedKey;
            const isToday = cell.key === today;
            const hidden = dayItems.length - MAX_CHIPS_PER_DAY;

            return (
              <button
                key={cell.key}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${formatDayLabel(cell.key)}, ${eventCountLabel(dayItems.length)}`}
                onClick={() => {
                  // Primero el mes: así el día clickeado queda seleccionado al final.
                  if (!cell.inMonth) {
                    onChangeMonth(
                      cell.date.getFullYear(),
                      cell.date.getMonth(),
                    );
                  }
                  onSelectDay(cell.key);
                }}
                className={cn(
                  "flex min-h-[76px] flex-col gap-1 rounded-lg border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-franja-gold",
                  isSelected
                    ? "border-franja-morada bg-franja-rose"
                    : "border-franja-border bg-white hover:bg-franja-surface",
                  !cell.inMonth && "opacity-55",
                  isToday && !isSelected && "border-franja-gold",
                )}
              >
                <span
                  className={cn(
                    "text-[13px] font-bold",
                    isSelected ? "text-franja-morada" : "text-franja-dark",
                  )}
                >
                  {cell.day}
                </span>

                {dayItems.slice(0, MAX_CHIPS_PER_DAY).map((item) =>
                  item.todoElDia ? (
                    // Barra de color sin horario, pintada en todo el rango.
                    <span
                      key={item.key}
                      className="truncate rounded-[4px] px-1 text-[10px] leading-4 font-bold"
                      style={estiloBarraCategoria(item.categoria)}
                    >
                      {item.titulo}
                    </span>
                  ) : (
                    <span
                      key={item.key}
                      className="truncate rounded-[4px] bg-franja-morada/10 px-1 text-[10px] leading-4 font-bold text-franja-morada"
                    >
                      {item.titulo}
                    </span>
                  ),
                )}

                {hidden > 0 ? (
                  <span className="text-[10px] leading-4 font-bold text-franja-muted">
                    +{hidden} más
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {legend.length > 0 ? (
          <ul
            aria-label="Categorías del mes"
            className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-franja-border pt-3"
          >
            {legend.map((categoria) => (
              <li
                key={categoria.id}
                className="flex items-center gap-1.5 text-[11px] font-bold text-franja-dark"
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: categoria.color }}
                />
                {categoria.label}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <aside className="w-full rounded-xl bg-franja-surface p-5 lg:w-[360px] lg:shrink-0">
        <h2 className="text-[15px] leading-[22px] font-bold text-franja-dark">
          {formatDayLabel(selectedKey)}
        </h2>
        <p className="mt-1 text-[13px] text-franja-muted">
          {eventCountLabel(selectedEvents.length)}
        </p>

        {selectedEvents.length === 0 ? (
          <p className="mt-4 text-[13px] text-franja-muted">
            {emptyDayMessage}
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {selectedEvents.map((item) => (
              <li key={item.key}>
                <a
                  href={item.href}
                  className="flex flex-col gap-1 rounded-lg border border-franja-border bg-white p-3 transition-colors hover:border-franja-morada focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-franja-gold"
                >
                  <span className="flex items-center gap-1.5 text-[13px] font-bold text-franja-morada">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: categoriaEvento(item.categoria).color,
                      }}
                    />
                    {etiquetaHoraria(item)}
                  </span>
                  <span className="text-sm leading-[20px] font-bold text-franja-dark">
                    {item.titulo}
                  </span>
                  <span className="text-[13px] text-franja-muted">
                    {item.lugar}
                  </span>
                  {item.badge ? (
                    <span className="w-fit rounded-[4px] bg-franja-rose px-1.5 text-[11px] font-bold text-franja-morada">
                      {item.badge}
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
          </ul>
        )}

        {dayAction ? (
          <div className="mt-4">{dayAction(selectedKey)}</div>
        ) : null}
      </aside>
    </section>
  );
}
