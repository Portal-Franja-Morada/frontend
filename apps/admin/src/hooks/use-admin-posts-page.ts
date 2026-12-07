import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { readPreviewDataState } from "../lib/data-state";
import { getApiBaseUrl } from "../lib/api";
import {
  adminPostsRange,
  adminPostsTotalPages,
  parseListPage,
} from "../lib/pagination";
import { fetchAdminPostsStats, listAdminPosts } from "../lib/posts-api";
import { SEARCH_DEBOUNCE_MS } from "../lib/constants";
import { adminQueryKeys } from "../lib/query-keys";
import { resolveCachedListState } from "../lib/query-state";
import type { AdminPostsPage, ContentEstado } from "../types/content";

function readEstadoFilter(search: string): ContentEstado | undefined {
  const value = new URLSearchParams(search).get("estado");
  if (value === "borrador" || value === "publicado") {
    return value;
  }
  return undefined;
}

export function useAdminPostsPage() {
  const previewState = readPreviewDataState();
  const apiReady = Boolean(getApiBaseUrl());
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(
    () => searchParams.get("q") ?? "",
  );

  const query = searchParams.get("q") ?? "";
  const estadoFilter = readEstadoFilter(searchParams.toString());
  const requestedPage = parseListPage(searchParams.toString());
  const filters = {
    page: requestedPage,
    q: query,
    estado: estadoFilter ?? null,
  };

  const listQuery = useQuery({
    queryKey: adminQueryKeys.posts.list(filters),
    queryFn: ({ signal }) =>
      listAdminPosts({
        page: requestedPage,
        q: query || undefined,
        estado: estadoFilter,
        signal,
      }),
    enabled: apiReady && !previewState,
    placeholderData: keepPreviousData,
  });

  const statsQuery = useQuery({
    queryKey: adminQueryKeys.posts.stats,
    queryFn: ({ signal }) => fetchAdminPostsStats(signal),
    enabled: apiReady && !previewState,
  });

  const list = listQuery.data;
  const posts = list?.items ?? [];
  const page = list?.page ?? requestedPage;
  const total = list?.total ?? 0;

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  useEffect(() => {
    if (previewState || !list || listQuery.isPlaceholderData) return;
    const pages = adminPostsTotalPages(list.total);
    if (
      list.total > 0 &&
      list.items.length === 0 &&
      pages > 0 &&
      requestedPage !== pages
    ) {
      const next = new URLSearchParams(searchParams);
      next.set("page", String(pages));
      setSearchParams(next, { replace: true });
    }
  }, [
    list,
    listQuery.isPlaceholderData,
    previewState,
    requestedPage,
    searchParams,
    setSearchParams,
  ]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      const current = searchParams.get("q") ?? "";
      if (trimmed === current) {
        return;
      }
      const next = new URLSearchParams(searchParams);
      if (trimmed) {
        next.set("q", trimmed);
      } else {
        next.delete("q");
      }
      next.delete("page");
      setSearchParams(next, { replace: true });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(handle);
  }, [searchInput, searchParams, setSearchParams]);

  const clearPreviewAndReload = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    next.delete("estado");
    setSearchParams(next, { replace: true });
    window.location.reload();
  }, [searchParams, setSearchParams]);

  const setEstadoFilter = useCallback(
    (estado: ContentEstado | "todos") => {
      const next = new URLSearchParams(searchParams);
      if (estado === "todos") {
        next.delete("estado");
      } else {
        next.set("estado", estado);
      }
      next.delete("page");
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const goToPage = useCallback(
    (nextPage: number) => {
      const next = new URLSearchParams(searchParams);
      if (nextPage <= 1) {
        next.delete("page");
      } else {
        next.set("page", String(nextPage));
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const refresh = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: adminQueryKeys.posts.all });
  }, [queryClient]);

  const pages = adminPostsTotalPages(total);
  const range = adminPostsRange(page, total);
  const dataState = resolveCachedListState({
    preview: previewState,
    apiReady,
    hasData: Boolean(list),
    isError: listQuery.isError,
    isPlaceholderData: listQuery.isPlaceholderData,
    total,
    itemCount: posts.length,
  });
  const retry =
    previewState === "error"
      ? clearPreviewAndReload
      : () => {
          void listQuery.refetch();
          void statsQuery.refetch();
        };

  const selectValue = useMemo(() => estadoFilter ?? "todos", [estadoFilter]);

  const removePost = useCallback(
    (id: string) => {
      queryClient.setQueriesData<AdminPostsPage>(
        { queryKey: adminQueryKeys.posts.lists },
        (current) => {
          if (!current?.items.some((post) => post.id === id)) return current;
          return {
            ...current,
            items: current.items.filter((post) => post.id !== id),
            total: Math.max(0, current.total - 1),
          };
        },
      );
    },
    [queryClient],
  );

  return {
    posts,
    stats: statsQuery.data ?? null,
    dataState,
    page,
    total,
    pages,
    from: range.from,
    to: range.to,
    searchInput,
    setSearchInput,
    selectValue,
    setEstadoFilter,
    goToPage,
    retry,
    refresh,
    removePost,
  };
}
