import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { DataState } from "../lib/data-state";
import { readPreviewDataState } from "../lib/data-state";
import { getApiBaseUrl } from "../lib/api";
import {
  adminReportesRange,
  adminReportesTotalPages,
  parseListPage,
} from "../lib/pagination";
import { listReportes, resolveReporte } from "../lib/reportes-api";
import type { ReporteAdmin, ReporteEstado } from "../types/reportes";

type FetchStatus = "idle" | "loading" | "error" | "ok";

function readEstadoFilter(search: string): ReporteEstado | undefined {
  const value = new URLSearchParams(search).get("estado");
  if (value === "nuevo" || value === "resuelto") {
    return value;
  }
  return undefined;
}

function resolveDataState(
  preview: DataState | null,
  fetchStatus: FetchStatus,
  total: number,
): DataState {
  if (preview) {
    return preview;
  }
  if (fetchStatus === "loading") {
    return "cargando";
  }
  if (fetchStatus === "error") {
    return "error";
  }
  if (total === 0) {
    return "vacio";
  }
  return "ok";
}

export function useAdminReportesPage() {
  const previewState = readPreviewDataState();
  const [searchParams, setSearchParams] = useSearchParams();
  const [reportes, setReportes] = useState<ReporteAdmin[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [fetchStatus, setFetchStatus] = useState<FetchStatus>(
    getApiBaseUrl() ? "loading" : "error",
  );
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const estadoFilter = readEstadoFilter(searchParams.toString());
  const requestedPage = parseListPage(searchParams.toString());

  const load = useCallback(async () => {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      setReportes([]);
      setPage(requestedPage);
      setTotal(0);
      setFetchStatus("error");
      return;
    }

    setFetchStatus("loading");
    try {
      const list = await listReportes({
        page: requestedPage,
        estado: estadoFilter,
      });

      const pages = adminReportesTotalPages(list.total);
      if (list.total > 0 && list.items.length === 0 && pages > 0) {
        const next = new URLSearchParams(searchParams);
        next.set("page", String(pages));
        setSearchParams(next, { replace: true });
        return;
      }

      setReportes(list.items);
      setPage(list.page);
      setTotal(list.total);
      setFetchStatus("ok");
    } catch {
      setReportes([]);
      setPage(requestedPage);
      setTotal(0);
      setFetchStatus("error");
    }
  }, [estadoFilter, requestedPage, searchParams, setSearchParams]);

  useEffect(() => {
    void load();
  }, [load]);

  const dataState = useMemo(
    () => resolveDataState(previewState, fetchStatus, total),
    [fetchStatus, previewState, total],
  );

  const pages = adminReportesTotalPages(total);
  const { from, to } = adminReportesRange(page, total);

  const setEstadoFilter = (estado: "" | ReporteEstado) => {
    const next = new URLSearchParams(searchParams);
    if (estado) {
      next.set("estado", estado);
    } else {
      next.delete("estado");
    }
    next.delete("page");
    setSearchParams(next, { replace: true });
  };

  const goToPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(nextPage));
    setSearchParams(next, { replace: true });
  };

  const markResolved = async (id: string) => {
    setResolvingId(id);
    setActionError(null);
    try {
      const updated = await resolveReporte(id);
      setReportes((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      );
      if (estadoFilter === "nuevo") {
        setReportes((current) => current.filter((item) => item.id !== id));
        setTotal((current) => Math.max(0, current - 1));
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "No pudimos marcar el reporte como resuelto.";
      setActionError(message);
    } finally {
      setResolvingId(null);
    }
  };

  const selectValue = estadoFilter ?? "";

  return {
    reportes,
    dataState,
    page,
    total,
    pages,
    from,
    to,
    selectValue,
    setEstadoFilter,
    goToPage,
    retry: load,
    resolvingId,
    actionError,
    dismissActionError: () => setActionError(null),
    markResolved,
  };
}
