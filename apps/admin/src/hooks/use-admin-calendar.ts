import type { EventCalendarItem } from "@franja/ui/components/event-calendar";
import {
  defaultSelectedKeyForMonth,
  monthRangeIso,
  todayKeyInArgentina,
} from "@franja/ui/lib/calendar";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { mapAdminEventToCalendarItem } from "../lib/admin-calendar";
import { getApiBaseUrl } from "../lib/api";
import type { DataState } from "../lib/data-state";
import { readPreviewDataState } from "../lib/data-state";
import { listAdminEventsInRange } from "../lib/events-api";
import { adminQueryKeys } from "../lib/query-keys";

function currentArgentinaMonth(): { year: number; month: number } {
  const [year, month] = todayKeyInArgentina().split("-").map(Number);
  return { year: year ?? 1970, month: (month ?? 1) - 1 };
}

export function useAdminCalendar() {
  const previewState = readPreviewDataState();
  const apiReady = Boolean(getApiBaseUrl());
  const initial = currentArgentinaMonth();
  const [year, setYear] = useState(initial.year);
  const [month, setMonth] = useState(initial.month);
  const [selectedKey, setSelectedKey] = useState(() =>
    defaultSelectedKeyForMonth(initial.year, initial.month),
  );

  const { desde, hasta } = monthRangeIso(year, month);
  const query = useQuery({
    queryKey: adminQueryKeys.events.calendar(year, month),
    queryFn: ({ signal }) => listAdminEventsInRange(desde, hasta, signal),
    enabled: apiReady && !previewState,
  });

  const changeMonth = useCallback((nextYear: number, nextMonth: number) => {
    setYear(nextYear);
    setMonth(nextMonth);
    setSelectedKey(defaultSelectedKeyForMonth(nextYear, nextMonth));
  }, []);

  const selectDay = useCallback((key: string) => {
    setSelectedKey(key);
  }, []);

  const events: EventCalendarItem[] = (query.data ?? []).map(
    mapAdminEventToCalendarItem,
  );

  const dataState: DataState =
    previewState ??
    (!apiReady
      ? "error"
      : query.isPending
        ? "cargando"
        : query.isError
          ? "error"
          : "ok");

  return {
    year,
    month,
    events,
    selectedKey,
    dataState,
    selectDay,
    changeMonth,
    retry: () => {
      void query.refetch();
    },
  };
}
