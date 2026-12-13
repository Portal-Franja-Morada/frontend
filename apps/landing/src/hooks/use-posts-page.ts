import { useCallback, useState } from "react";
import type { DataState } from "../lib/data-state";
import { readPreviewDataState } from "../lib/data-state";
import { loadNewsList, type NewsListInitial } from "../lib/load-public-content";
import { withMinSkeleton } from "../lib/min-skeleton";
import { postsRange, totalPages, visiblePageNumbers } from "../lib/pagination";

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

export function usePostsPage(initial: NewsListInitial) {
  const previewState = readPreviewDataState();
  const [news, setNews] = useState(initial.news);
  const [page, setPage] = useState(initial.page);
  const [total, setTotal] = useState(initial.total);
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>(
    statusFrom(initial.dataState),
  );

  const load = useCallback(async () => {
    setFetchStatus("loading");
    const next = await withMinSkeleton(loadNewsList(window.location.search));
    if (next.redirectTo) {
      window.location.replace(next.redirectTo);
      return;
    }
    setNews(next.news);
    setPage(next.page);
    setTotal(next.total);
    setFetchStatus(statusFrom(next.dataState));
  }, []);

  const clearPreviewAndReload = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("estado");
    window.location.href = url.toString();
  }, []);

  const pages = totalPages(total);
  const range = postsRange(page, total);
  const pageNumbers = visiblePageNumbers(page, pages);
  const dataState = resolveDataState(previewState, fetchStatus, total);
  const retry = previewState === "error" ? clearPreviewAndReload : load;

  return {
    news,
    dataState,
    page,
    total,
    pages,
    from: range.from,
    to: range.to,
    pageNumbers,
    retry,
  };
}
