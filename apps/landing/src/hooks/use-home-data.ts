import { useCallback, useState } from "react";
import type { DataState } from "../lib/data-state";
import { readPreviewDataState } from "../lib/data-state";
import { loadHome, type HomeInitial } from "../lib/load-public-content";
import type { AgendaEvent, NewsItem } from "../types/view";

type FetchStatus = "idle" | "loading" | "error" | "ok";

function statusFrom(state: DataState): FetchStatus {
  if (state === "cargando") return "loading";
  if (state === "error") return "error";
  return "ok";
}

function sectionState(status: FetchStatus, count: number): DataState {
  if (status === "loading") return "cargando";
  if (status === "error") return "error";
  if (count === 0) return "vacio";
  return "ok";
}

export function useHomeData(initial: HomeInitial) {
  const previewState = readPreviewDataState();
  const [events, setEvents] = useState<AgendaEvent[]>(initial.events);
  const [news, setNews] = useState<NewsItem[]>(initial.news);
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>(
    statusFrom(
      initial.eventsState === "error" || initial.newsState === "error"
        ? "error"
        : initial.eventsState === "cargando" || initial.newsState === "cargando"
          ? "cargando"
          : "ok",
    ),
  );

  const load = useCallback(async () => {
    const next = await loadHome(window.location.search);
    setEvents(next.events);
    setNews(next.news);
    setFetchStatus(
      statusFrom(
        next.eventsState === "error" || next.newsState === "error"
          ? "error"
          : "ok",
      ),
    );
  }, []);

  const clearPreviewAndReload = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("estado");
    window.location.href = url.toString();
  }, []);

  if (previewState) {
    return {
      events: [] as AgendaEvent[],
      news: [] as NewsItem[],
      eventsState: previewState,
      newsState: previewState,
      retry: previewState === "error" ? clearPreviewAndReload : load,
    };
  }

  const eventsState = sectionState(fetchStatus, events.length);
  const newsState = sectionState(fetchStatus, news.length);

  return {
    events,
    news,
    eventsState,
    newsState,
    retry: load,
  };
}
