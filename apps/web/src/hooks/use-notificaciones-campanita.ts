import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../lib/api";
import {
  fetchNotificaciones,
  fetchNotificacionesNoLeidas,
  markNotificacionesVistas,
} from "../lib/notificaciones-api";
import {
  NOTIFICACIONES_POLL_MS,
  shouldHideCampanitaPorEstado,
  shouldPollNotificaciones,
  unreadIdsAtOpen,
} from "../lib/notificaciones-logic";
import type { NotificacionItem } from "../types/notificaciones";

export type NotificacionesListPhase = "idle" | "loading" | "ready" | "error";

export function useNotificacionesCampanita(enabled: boolean) {
  const [hidden, setHidden] = useState(false);
  const [noLeidas, setNoLeidas] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificacionItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [listPhase, setListPhase] = useState<NotificacionesListPhase>("idle");
  const [highlightIds, setHighlightIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    () =>
      typeof document !== "undefined" && document.visibilityState === "visible",
  );

  const hiddenRef = useRef(hidden);
  hiddenRef.current = hidden;

  const refreshCount = useCallback(async () => {
    if (!enabled || hiddenRef.current) return;
    try {
      const data = await fetchNotificacionesNoLeidas();
      setNoLeidas(data.noLeidas);
    } catch (error) {
      if (
        error instanceof ApiError &&
        shouldHideCampanitaPorEstado(error.status)
      ) {
        setHidden(true);
      }
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    void refreshCount();
  }, [enabled, refreshCount]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => {
      const visible = document.visibilityState === "visible";
      setTabVisible(visible);
      if (visible && enabled && !hiddenRef.current) {
        void refreshCount();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [enabled, refreshCount]);

  useEffect(() => {
    if (!enabled || hidden || !shouldPollNotificaciones(tabVisible)) return;
    const id = window.setInterval(() => {
      void refreshCount();
    }, NOTIFICACIONES_POLL_MS);
    return () => window.clearInterval(id);
  }, [enabled, hidden, tabVisible, refreshCount]);

  const loadList = useCallback(async () => {
    setListPhase("loading");
    try {
      const data = await fetchNotificaciones();
      setItems(data.items);
      setNextCursor(data.nextCursor);
      setHighlightIds(unreadIdsAtOpen(data.items));
      setListPhase("ready");
    } catch {
      setItems([]);
      setNextCursor(null);
      setHighlightIds(new Set());
      setListPhase("error");
    }
  }, []);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (next) {
        setNoLeidas(0);
        void loadList();
        void markNotificacionesVistas().catch(() => undefined);
        return;
      }
      setListPhase("idle");
      setItems([]);
      setNextCursor(null);
      setHighlightIds(new Set());
      void refreshCount();
    },
    [loadList, refreshCount],
  );

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const data = await fetchNotificaciones(nextCursor);
      setItems((prev) => [...prev, ...data.items]);
      setNextCursor(data.nextCursor);
    } catch {
      // El listado ya cargado sigue visible; el usuario puede reintentar.
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, nextCursor]);

  return {
    hidden,
    noLeidas,
    open,
    items,
    nextCursor,
    listPhase,
    highlightIds,
    loadingMore,
    handleOpenChange,
    loadMore,
  };
}
