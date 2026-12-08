import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, isRequestCancelled } from "../lib/api";
import {
  buscarUsuariosAdmin,
  cambiarRolUsuario,
  fetchAdminCentroList,
} from "../lib/admins-api";
import type { FieldError } from "../lib/form-validation";
import type { AdminCentroItem, UsuarioBusquedaItem } from "../types/admins";
import type { DataState } from "../lib/data-state";

const BUSQUEDA_MIN = 3;

type RemoveTarget = Pick<AdminCentroItem, "id" | "email">;

export function useAdminAdminsPage() {
  const [items, setItems] = useState<AdminCentroItem[]>([]);
  const [dataState, setDataState] = useState<DataState>("cargando");
  const [removeTarget, setRemoveTarget] = useState<RemoveTarget | null>(null);
  const [removing, setRemoving] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [addQuery, setAddQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UsuarioBusquedaItem[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addSearched, setAddSearched] = useState(false);
  const [addFieldError, setAddFieldError] = useState<FieldError | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    setDataState("cargando");
    try {
      const data = await fetchAdminCentroList();
      setItems(data.items);
      setDataState(data.items.length === 0 ? "vacio" : "ok");
    } catch {
      setDataState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    return () => searchAbortRef.current?.abort();
  }, []);

  const openRemove = useCallback((admin: AdminCentroItem) => {
    setDialogError(null);
    setRemoveTarget({ id: admin.id, email: admin.email });
  }, []);

  const closeRemove = useCallback(() => {
    if (removing) return;
    setRemoveTarget(null);
    setDialogError(null);
  }, [removing]);

  const confirmRemove = useCallback(async () => {
    if (!removeTarget) return;
    setRemoving(true);
    setDialogError(null);
    try {
      await cambiarRolUsuario(removeTarget.id, { rol: "STUDENT" });
      setRemoveTarget(null);
      setToast(`Quitamos permisos de administración a ${removeTarget.email}.`);
      await load();
    } catch (error) {
      if (error instanceof ApiError) {
        setDialogError(error.message);
      } else {
        setDialogError("No pudimos quitar el admin. Probá de nuevo.");
      }
    } finally {
      setRemoving(false);
    }
  }, [load, removeTarget]);

  const resetAddState = useCallback(() => {
    setAddQuery("");
    setSearchResults([]);
    setSelectedUserId(null);
    setAddError(null);
    setAddFieldError(null);
    setAddSearched(false);
    setSearching(false);
    setPromoting(false);
  }, []);

  const openAdd = useCallback(() => {
    resetAddState();
    setAddOpen(true);
  }, [resetAddState]);

  const closeAdd = useCallback(() => {
    if (promoting) return;
    setAddOpen(false);
    resetAddState();
  }, [promoting, resetAddState]);

  const runSearch = useCallback(async () => {
    const q = addQuery.trim();
    if (q.length < BUSQUEDA_MIN) {
      setAddError(null);
      setAddFieldError({
        id: "admin-search",
        label: "búsqueda",
        message: "Ingresá al menos 3 caracteres para buscar.",
      });
      return;
    }
    setAddFieldError(null);
    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    setSearching(true);
    setAddError(null);
    setAddSearched(false);
    setSearchResults([]);
    setSelectedUserId(null);
    try {
      const data = await buscarUsuariosAdmin(q, controller.signal);
      if (controller.signal.aborted) return;
      setSearchResults(data.items);
      setAddSearched(true);
    } catch (error) {
      if (controller.signal.aborted || isRequestCancelled(error)) return;
      if (error instanceof ApiError) {
        setAddError(error.message);
      } else {
        setAddError("No pudimos buscar. Probá de nuevo.");
      }
    } finally {
      if (!controller.signal.aborted) setSearching(false);
    }
  }, [addQuery]);

  const confirmAdd = useCallback(async () => {
    if (!selectedUserId) return;
    const selected = searchResults.find((item) => item.id === selectedUserId);
    if (!selected) return;

    setPromoting(true);
    setAddError(null);
    try {
      await cambiarRolUsuario(selectedUserId, { rol: "ADMIN" });
      setAddOpen(false);
      resetAddState();
      setToast(`${selected.email} ahora es administradora del centro.`);
      await load();
    } catch (error) {
      if (error instanceof ApiError) {
        setAddError(error.message);
      } else {
        setAddError("No pudimos agregar el admin. Probá de nuevo.");
      }
    } finally {
      setPromoting(false);
    }
  }, [load, resetAddState, searchResults, selectedUserId]);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  return {
    items,
    dataState,
    removeOpen: removeTarget !== null,
    removeEmail: removeTarget?.email ?? "",
    removing,
    dialogError,
    toast,
    addOpen,
    addQuery,
    addFieldError,
    setAddQuery: (value: string) => {
      setAddQuery(value);
      setAddFieldError(null);
    },
    searchResults,
    selectedUserId,
    setSelectedUserId,
    searching,
    promoting,
    addError,
    addSearched,
    retry: load,
    refresh: load,
    openRemove,
    closeRemove,
    confirmRemove,
    openAdd,
    closeAdd,
    runSearch,
    confirmAdd,
    dismissToast,
  };
}
