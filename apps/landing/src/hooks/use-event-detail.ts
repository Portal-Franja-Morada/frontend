import { useCallback, useState } from "react";
import type { DataState } from "../lib/data-state";
import { readPreviewDataState } from "../lib/data-state";
import {
  loadEventDetail,
  type EventDetailInitial,
  type EventDetailView,
} from "../lib/load-public-content";
import { withMinSkeleton } from "../lib/min-skeleton";
import { parseEventSlugFromPathname } from "../lib/post-slug";

type FetchStatus = "idle" | "loading" | "not_found" | "error" | "ok";

export type { EventDetailView };

function statusFrom(state: DataState): FetchStatus {
  if (state === "cargando") return "loading";
  if (state === "vacio") return "not_found";
  if (state === "error") return "error";
  return "ok";
}

function resolveDataState(
  preview: DataState | null,
  fetchStatus: FetchStatus,
): DataState {
  if (preview) return preview;
  if (fetchStatus === "loading") return "cargando";
  if (fetchStatus === "not_found") return "vacio";
  if (fetchStatus === "error") return "error";
  return "ok";
}

export function useEventDetail(initial: EventDetailInitial) {
  const previewState = readPreviewDataState();
  const slug =
    typeof window !== "undefined"
      ? parseEventSlugFromPathname(window.location.pathname)
      : (initial.event?.slug ?? null);

  const [event, setEvent] = useState<EventDetailView | null>(initial.event);
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>(
    statusFrom(initial.dataState),
  );

  const load = useCallback(async () => {
    const currentSlug =
      parseEventSlugFromPathname(window.location.pathname) ??
      initial.event?.slug ??
      "";
    setFetchStatus("loading");
    const next = await withMinSkeleton(
      loadEventDetail(currentSlug, window.location.search),
    );
    setEvent(next.event);
    setFetchStatus(statusFrom(next.dataState));
    if (next.dataState === "ok") {
      document.title = next.documentTitle;
    }
  }, [initial.event?.slug]);

  const clearPreviewAndReload = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("estado");
    window.location.href = url.toString();
  }, []);

  const dataState = resolveDataState(previewState, fetchStatus);
  const retry = previewState === "error" ? clearPreviewAndReload : load;

  return {
    slug,
    event,
    dataState,
    retry,
  };
}
