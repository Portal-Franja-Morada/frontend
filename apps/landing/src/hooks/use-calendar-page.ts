import type { EventCalendarItem } from "@franja/ui/components/event-calendar";
import { defaultSelectedKeyForMonth } from "@franja/ui/lib/calendar";
import { useCallback, useState } from "react";
import type { DataState } from "../lib/data-state";
import { readPreviewDataState } from "../lib/data-state";
import {
  fetchCalendarMonth,
  type CalendarInitial,
} from "../lib/load-public-content";
import { withMinSkeleton } from "../lib/min-skeleton";

type FetchStatus = "loading" | "error" | "ok";

function statusFrom(state: DataState): FetchStatus {
  if (state === "cargando") return "loading";
  if (state === "error") return "error";
  return "ok";
}

function resolveDataState(
  preview: DataState | null,
  fetchStatus: FetchStatus,
): DataState {
  if (preview) return preview;
  if (fetchStatus === "loading") return "cargando";
  if (fetchStatus === "error") return "error";
  return "ok";
}

export function useCalendarPage(initial: CalendarInitial) {
  const previewState = readPreviewDataState();
  const [year, setYear] = useState(initial.year);
  const [month, setMonth] = useState(initial.month);
  const [events, setEvents] = useState<EventCalendarItem[]>(initial.events);
  const [selectedKey, setSelectedKey] = useState(() =>
    defaultSelectedKeyForMonth(initial.year, initial.month),
  );
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>(
    statusFrom(initial.dataState),
  );

  const loadMonth = useCallback(async (nextYear: number, nextMonth: number) => {
    setFetchStatus("loading");
    const next = await withMinSkeleton(fetchCalendarMonth(nextYear, nextMonth));
    setYear(nextYear);
    setMonth(nextMonth);
    setEvents(next.events);
    setSelectedKey(defaultSelectedKeyForMonth(nextYear, nextMonth));
    setFetchStatus(statusFrom(next.dataState));
  }, []);

  const changeMonth = useCallback(
    (nextYear: number, nextMonth: number) => {
      void loadMonth(nextYear, nextMonth);
    },
    [loadMonth],
  );

  const selectDay = useCallback((key: string) => {
    setSelectedKey(key);
  }, []);

  const clearPreviewAndReload = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("estado");
    window.location.href = url.toString();
  }, []);

  const retry =
    previewState === "error"
      ? clearPreviewAndReload
      : () => {
          void loadMonth(year, month);
        };

  return {
    year,
    month,
    events,
    selectedKey,
    dataState: resolveDataState(previewState, fetchStatus),
    selectDay,
    changeMonth,
    retry,
  };
}
