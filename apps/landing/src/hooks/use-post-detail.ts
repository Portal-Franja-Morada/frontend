import { useCallback, useState } from "react";
import type { DataState } from "../lib/data-state";
import { readPreviewDataState } from "../lib/data-state";
import {
  loadPostDetail,
  type PostDetailInitial,
  type PostDetailView,
} from "../lib/load-public-content";
import { parsePostSlugFromPathname } from "../lib/post-slug";
import { withMinSkeleton } from "../lib/min-skeleton";

type FetchStatus = "idle" | "loading" | "not_found" | "error" | "ok";

export type { PostDetailView };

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
  if (preview) {
    return preview;
  }
  if (fetchStatus === "loading") {
    return "cargando";
  }
  if (fetchStatus === "not_found") {
    return "vacio";
  }
  if (fetchStatus === "error") {
    return "error";
  }
  return "ok";
}

export function usePostDetail(initial: PostDetailInitial) {
  const previewState = readPreviewDataState();
  const slug =
    typeof window !== "undefined"
      ? parsePostSlugFromPathname(window.location.pathname)
      : (initial.post?.slug ?? null);

  const [post, setPost] = useState<PostDetailView | null>(initial.post);
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>(
    statusFrom(initial.dataState),
  );

  const load = useCallback(async () => {
    const currentSlug =
      parsePostSlugFromPathname(window.location.pathname) ??
      initial.post?.slug ??
      "";
    setFetchStatus("loading");
    const next = await withMinSkeleton(
      loadPostDetail(currentSlug, window.location.search),
    );
    setPost(next.post);
    setFetchStatus(statusFrom(next.dataState));
    if (next.dataState === "ok") {
      document.title = next.documentTitle;
    }
  }, [initial.post?.slug]);

  const clearPreviewAndReload = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("estado");
    window.location.href = url.toString();
  }, []);

  const dataState = resolveDataState(previewState, fetchStatus);
  const retry = previewState === "error" ? clearPreviewAndReload : load;

  return {
    slug,
    post,
    dataState,
    retry,
  };
}
