import { useCallback, useState } from "react";
import type { DataState } from "../lib/data-state";
import { readPreviewDataState } from "../lib/data-state";
import { EVENTS_PAGE_LIMIT } from "../lib/constants";
import { formatEventsPeriodLabel } from "../lib/events-period";
import {
  loadEventsList,
  type EventsListInitial,
} from "../lib/load-public-content";
import { withMinSkeleton } from "../lib/min-skeleton";
import {
  listRange,
  totalListPages,
  visiblePageNumbers,
} from "../lib/pagination";

type FetchStatus = "idle" | "loading" | "error" | "ok";

function statusFrom(state: DataState): FetchStatus {
  if (state === "cargando") return "loading";
  if (state === "error") return "error";
  return "ok";
}

function resolveDataState(
  preview: DataState | null,
  fetchStatus: FetchStatus,
  total: number,
): DataState {
  if (preview) return preview;
  if (fetchStatus === "loading") return "cargando";
  if (fetchStatus === "error") return "error";
  if (total === 0) return "vacio";
  return "ok";
}

export function useEventsPage(initial: EventsListInitial) {
  const previewState = readPreviewDataState();
  const [events, setEvents] = useState(initial.events);
  const [page, setPage] = useState(initial.page);
  const [total, setTotal] = useState(initial.total);
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>(
    statusFrom(initial.dataState),
  );

  const load = useCallback(async () => {
    setFetchStatus("loading");
    const next = await withMinSkeleton(loadEventsList(window.location.search));
    if (next.redirectTo) {
      window.location.replace(next.redirectTo);
      return;
    }
    setEvents(next.events);
    setPage(next.page);
    setTotal(next.total);
    setFetchStatus(statusFrom(next.dataState));
  }, []);

  const clearPreviewAndReload = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("estado");
    window.location.href = url.toString();
  }, []);

  const pages = totalListPages(total, EVENTS_PAGE_LIMIT);
  const range = listRange(page, total, EVENTS_PAGE_LIMIT);
  const pageNumbers = visiblePageNumbers(page, pages);
  const dataState = resolveDataState(previewState, fetchStatus, total);
  const periodLabel =
    dataState === "ok"
      ? formatEventsPeriodLabel(events.map((event) => event.inicio))
      : null;
  const retry = previewState === "error" ? clearPreviewAndReload : load;

  return {
    events,
    dataState,
    page,
    total,
    pages,
    from: range.from,
    to: range.to,
    pageNumbers,
    periodLabel,
    retry,
  };
}
