import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ApiError, getApiBaseUrl, isNetworkError } from "../lib/api";
import { adminQueryKeys } from "../lib/query-keys";
import type { FieldError } from "../lib/form-validation";
import { DEMO_PENDING } from "../lib/pending-demo";
import { readPendingDevState } from "../lib/pending-dev-state";
import {
  aplicarDiferenciaPadron,
  corregirIdentidad,
  descartarDiferenciaPadron,
  fetchAdminPending,
  rechazarUsuario,
  verificarUsuario,
} from "../lib/usuarios-api";
import { buildCorregirBody } from "../components/CorregirNombreDialog";
import { isRechazoMotivoValid } from "../components/RechazarVerificacionDialog";
import type { PendingResponse } from "../types/usuarios";

export type PendingTab = "verificacion" | "diferencias";

export type SuccessBanner = "corregir" | "verificar" | "rechazar" | null;

const EMPTY_PENDING: PendingResponse = {
  verificacion: { total: 0, items: [] },
  diferenciasPadron: { total: 0, items: [] },
};

function readTab(search: string): PendingTab {
  const tab = new URLSearchParams(search).get("tab");
  return tab === "diferencias" ? "diferencias" : "verificacion";
}

function removeVerificacionItem(
  data: PendingResponse,
  userId: string,
): PendingResponse {
  const items = data.verificacion.items.filter(
    (item) => item.userId !== userId,
  );
  const removed = items.length !== data.verificacion.items.length;
  return {
    ...data,
    verificacion: {
      total: removed
        ? Math.max(0, data.verificacion.total - 1)
        : data.verificacion.total,
      items,
    },
  };
}

function pendingMutationError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (isNetworkError(error)) return fallback;
  return fallback;
}

export function useAdminPendingPage() {
  const devState = useMemo(() => readPendingDevState(), []);
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = readTab(searchParams.toString());

  const queryClient = useQueryClient();
  const apiReady = Boolean(getApiBaseUrl());
  const pendingQuery = useQuery({
    queryKey: adminQueryKeys.pending,
    queryFn: ({ signal }) => fetchAdminPending(signal),
    enabled: !devState && apiReady,
  });
  const [demoData] = useState<PendingResponse>(() => {
    if (!devState) return EMPTY_PENDING;
    if (devState === "vacio") return EMPTY_PENDING;
    if (devState === "cargando" || devState === "error") return EMPTY_PENDING;
    return DEMO_PENDING;
  });
  const data = devState ? demoData : (pendingQuery.data ?? EMPTY_PENDING);

  const [successBanner, setSuccessBanner] = useState<SuccessBanner>(
    devState === "guardado-ok" ? "corregir" : null,
  );
  const [resolvedNotice, setResolvedNotice] = useState<{
    dni: string;
    perfil: string;
    padron: string;
  } | null>(
    devState === "diferencia-resuelta"
      ? {
          dni: "40111010",
          perfil: "Sofía Maidana",
          padron: "Sofía Belén Maidana",
        }
      : null,
  );

  const [dialogOpen, setDialogOpen] = useState(
    devState === "modal-corregir" || devState === "sin-cambios",
  );
  const [dialogUserId, setDialogUserId] = useState<string | null>(
    devState === "modal-corregir" || devState === "sin-cambios"
      ? DEMO_PENDING.diferenciasPadron.items[0]!.userId
      : null,
  );
  const [dialogDni, setDialogDni] = useState(devState ? "40111010" : "");
  const [dialogNombre, setDialogNombre] = useState(
    devState === "sin-cambios" ? "Sofía Belén" : "Sofía Belén",
  );
  const [dialogApellido, setDialogApellido] = useState("Maidana");
  const [dialogMotivo, setDialogMotivo] = useState(
    devState === "sin-cambios" ? "Coincide con el padrón." : "",
  );
  const [initialNombre, setInitialNombre] = useState("Sofía");
  const [initialApellido, setInitialApellido] = useState("Maidana");
  const [dialogError, setDialogError] = useState<string | null>(
    devState === "sin-cambios"
      ? "Los datos ya son esos: no hay nada para corregir"
      : null,
  );
  const [dialogSubmitting, setDialogSubmitting] = useState(false);
  const [dialogFieldError, setDialogFieldError] = useState<FieldError | null>(
    null,
  );
  const [rechazarFieldError, setRechazarFieldError] =
    useState<FieldError | null>(null);
  const [actionUserId, setActionUserId] = useState<string | null>(null);

  const [rechazarOpen, setRechazarOpen] = useState(
    devState === "modal-rechazar",
  );
  const [rechazarUserId, setRechazarUserId] = useState<string | null>(
    devState === "modal-rechazar"
      ? DEMO_PENDING.verificacion.items[0]!.userId
      : null,
  );
  const [rechazarDni, setRechazarDni] = useState(
    devState === "modal-rechazar" ? "40111001" : "",
  );
  const [rechazarNombre, setRechazarNombre] = useState(
    devState === "modal-rechazar" ? "Lucía" : "",
  );
  const [rechazarApellido, setRechazarApellido] = useState(
    devState === "modal-rechazar" ? "Gómez" : "",
  );
  const [rechazarMotivo, setRechazarMotivo] = useState("");
  const [rechazarError, setRechazarError] = useState<string | null>(null);

  const [verificarOpen, setVerificarOpen] = useState(
    devState === "modal-verificar",
  );
  const [verificarUserId, setVerificarUserId] = useState<string | null>(
    devState === "modal-verificar"
      ? DEMO_PENDING.verificacion.items[0]!.userId
      : null,
  );
  const [verificarDni, setVerificarDni] = useState(
    devState === "modal-verificar" ? "40111001" : "",
  );
  const [verificarNombre, setVerificarNombre] = useState(
    devState === "modal-verificar" ? "Lucía" : "",
  );
  const [verificarApellido, setVerificarApellido] = useState(
    devState === "modal-verificar" ? "Gómez" : "",
  );
  const [verificarError, setVerificarError] = useState<string | null>(null);

  const [errorToast, setErrorToast] = useState<string | null>(null);

  const [verificacionResolvedNotice, setVerificacionResolvedNotice] = useState<{
    dni: string;
    nombre: string;
  } | null>(null);

  const load = useCallback(async () => {
    if (devState || !apiReady) return;
    await queryClient.invalidateQueries({ queryKey: adminQueryKeys.pending });
  }, [apiReady, devState, queryClient]);

  type VerificacionActionVars = {
    userId: string;
    dni: string;
    nombre: string;
    apellido: string;
  };

  const verificarMutation = useMutation({
    mutationFn: ({ userId }: VerificacionActionVars) =>
      verificarUsuario(userId),
    onMutate: async ({ userId }) => {
      setErrorToast(null);
      await queryClient.cancelQueries({ queryKey: adminQueryKeys.pending });
      const previous = queryClient.getQueryData<PendingResponse>(
        adminQueryKeys.pending,
      );
      if (previous) {
        queryClient.setQueryData(
          adminQueryKeys.pending,
          removeVerificacionItem(previous, userId),
        );
      }
      setVerificarOpen(false);
      setActionUserId(userId);
      return { previous };
    },
    onError: (error, variables, context) => {
      if (error instanceof ApiError && error.status === 409) {
        setVerificacionResolvedNotice({
          dni: variables.dni,
          nombre: `${variables.nombre} ${variables.apellido}`.trim(),
        });
        void queryClient.invalidateQueries({
          queryKey: adminQueryKeys.pending,
        });
        return;
      }
      if (context?.previous) {
        queryClient.setQueryData(adminQueryKeys.pending, context.previous);
      }
      setErrorToast(
        pendingMutationError(error, "No pudimos verificar. Probá de nuevo."),
      );
    },
    onSuccess: () => {
      setSuccessBanner("verificar");
    },
    onSettled: () => {
      setActionUserId(null);
      if (!devState && apiReady) {
        void queryClient.invalidateQueries({
          queryKey: adminQueryKeys.pending,
        });
      }
    },
  });

  const rechazarMutation = useMutation({
    mutationFn: ({
      userId,
      motivo,
    }: VerificacionActionVars & { motivo: string }) =>
      rechazarUsuario(userId, motivo),
    onMutate: async ({ userId }) => {
      setErrorToast(null);
      await queryClient.cancelQueries({ queryKey: adminQueryKeys.pending });
      const previous = queryClient.getQueryData<PendingResponse>(
        adminQueryKeys.pending,
      );
      if (previous) {
        queryClient.setQueryData(
          adminQueryKeys.pending,
          removeVerificacionItem(previous, userId),
        );
      }
      setRechazarOpen(false);
      setActionUserId(userId);
      return { previous };
    },
    onError: (error, variables, context) => {
      if (error instanceof ApiError && error.status === 409) {
        setVerificacionResolvedNotice({
          dni: variables.dni,
          nombre: `${variables.nombre} ${variables.apellido}`.trim(),
        });
        void queryClient.invalidateQueries({
          queryKey: adminQueryKeys.pending,
        });
        return;
      }
      if (context?.previous) {
        queryClient.setQueryData(adminQueryKeys.pending, context.previous);
      }
      setErrorToast(
        pendingMutationError(error, "No pudimos rechazar. Probá de nuevo."),
      );
    },
    onSuccess: () => {
      setSuccessBanner("rechazar");
    },
    onSettled: () => {
      setActionUserId(null);
      if (!devState && apiReady) {
        void queryClient.invalidateQueries({
          queryKey: adminQueryKeys.pending,
        });
      }
    },
  });

  const verificarSubmitting = verificarMutation.isPending;
  const rechazarSubmitting = rechazarMutation.isPending;

  const setTab = useCallback(
    (next: PendingTab) => {
      const params = new URLSearchParams(searchParams);
      if (next === "diferencias") params.set("tab", "diferencias");
      else params.delete("tab");
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const openCorregir = useCallback(
    (userId: string, dni: string, nombre: string, apellido: string) => {
      setDialogUserId(userId);
      setDialogDni(dni);
      setDialogNombre(nombre);
      setDialogApellido(apellido);
      setInitialNombre(nombre);
      setInitialApellido(apellido);
      setDialogMotivo("");
      setDialogError(null);
      setDialogFieldError(null);
      setDialogOpen(true);
    },
    [],
  );

  const closeCorregir = useCallback(() => {
    if (dialogSubmitting) return;
    setDialogOpen(false);
    setDialogError(null);
  }, [dialogSubmitting]);

  const saveCorregir = useCallback(async () => {
    if (!dialogUserId) return;
    const body = buildCorregirBody(
      dialogNombre,
      dialogApellido,
      dialogMotivo,
      initialNombre,
      initialApellido,
    );
    if (!body) {
      setDialogError(null);
      setDialogFieldError(
        dialogMotivo.trim().length < 5
          ? {
              id: "corregir-motivo",
              label: "motivo",
              message: "Contá brevemente el motivo",
            }
          : {
              id: "corregir-nombre",
              label: "nombre",
              message: "Indicá un cambio en nombre o apellido",
            },
      );
      return;
    }
    setDialogFieldError(null);

    if (devState) {
      if (devState === "sin-cambios") return;
      setDialogSubmitting(true);
      window.setTimeout(() => {
        setDialogSubmitting(false);
        setDialogOpen(false);
        setSuccessBanner("corregir");
      }, 500);
      return;
    }

    setDialogSubmitting(true);
    setDialogError(null);
    try {
      await corregirIdentidad(dialogUserId, body);
      setDialogOpen(false);
      setSuccessBanner("corregir");
      await load();
    } catch (error) {
      if (error instanceof ApiError) {
        setDialogError(error.message);
      } else if (isNetworkError(error)) {
        setDialogError("No pudimos guardar. Probá de nuevo.");
      } else {
        setDialogError("No pudimos guardar. Probá de nuevo.");
      }
    } finally {
      setDialogSubmitting(false);
    }
  }, [
    devState,
    dialogApellido,
    dialogMotivo,
    dialogNombre,
    dialogUserId,
    initialApellido,
    initialNombre,
    load,
  ]);

  const aplicarPadron = useCallback(
    async (userId: string, dni: string, perfil: string, padron: string) => {
      if (devState) {
        setResolvedNotice({ dni, perfil, padron });
        return;
      }
      setActionUserId(userId);
      setResolvedNotice(null);
      try {
        await aplicarDiferenciaPadron(userId);
        setSuccessBanner("corregir");
        await load();
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          setResolvedNotice({ dni, perfil, padron });
        }
        await load();
      } finally {
        setActionUserId(null);
      }
    },
    [devState, load],
  );

  const mantenerActual = useCallback(
    async (userId: string, dni: string, perfil: string, padron: string) => {
      if (devState) {
        setResolvedNotice({ dni, perfil, padron });
        return;
      }
      setActionUserId(userId);
      setResolvedNotice(null);
      try {
        await descartarDiferenciaPadron(userId);
        await load();
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          setResolvedNotice({ dni, perfil, padron });
        }
        await load();
      } finally {
        setActionUserId(null);
      }
    },
    [devState, load],
  );

  const openRechazar = useCallback(
    (userId: string, dni: string, nombre: string, apellido: string) => {
      setRechazarUserId(userId);
      setRechazarDni(dni);
      setRechazarNombre(nombre);
      setRechazarApellido(apellido);
      setRechazarMotivo("");
      setRechazarError(null);
      setRechazarFieldError(null);
      setRechazarOpen(true);
    },
    [],
  );

  const closeRechazar = useCallback(() => {
    if (rechazarSubmitting) return;
    setRechazarOpen(false);
    setRechazarError(null);
  }, [rechazarSubmitting]);

  const confirmRechazar = useCallback(() => {
    if (!rechazarUserId) return;
    if (!isRechazoMotivoValid(rechazarMotivo)) {
      setRechazarError(null);
      setRechazarFieldError({
        id: "rechazar-motivo",
        label: "motivo",
        message: "Contá brevemente el motivo",
      });
      return;
    }
    setRechazarFieldError(null);

    if (devState) {
      setRechazarOpen(false);
      setSuccessBanner("rechazar");
      return;
    }

    setRechazarError(null);
    rechazarMutation.mutate({
      userId: rechazarUserId,
      motivo: rechazarMotivo.trim(),
      dni: rechazarDni,
      nombre: rechazarNombre,
      apellido: rechazarApellido,
    });
  }, [
    devState,
    rechazarApellido,
    rechazarDni,
    rechazarMotivo,
    rechazarMutation,
    rechazarNombre,
    rechazarUserId,
  ]);

  const openVerificar = useCallback(
    (userId: string, dni: string, nombre: string, apellido: string) => {
      setVerificarUserId(userId);
      setVerificarDni(dni);
      setVerificarNombre(nombre);
      setVerificarApellido(apellido);
      setVerificarError(null);
      setVerificarOpen(true);
    },
    [],
  );

  const closeVerificar = useCallback(() => {
    if (verificarSubmitting) return;
    setVerificarOpen(false);
    setVerificarError(null);
  }, [verificarSubmitting]);

  const confirmVerificar = useCallback(() => {
    if (!verificarUserId) return;

    if (devState) {
      setVerificarOpen(false);
      setSuccessBanner("verificar");
      return;
    }

    setVerificarError(null);
    verificarMutation.mutate({
      userId: verificarUserId,
      dni: verificarDni,
      nombre: verificarNombre,
      apellido: verificarApellido,
    });
  }, [
    devState,
    verificarApellido,
    verificarDni,
    verificarMutation,
    verificarNombre,
    verificarUserId,
  ]);

  const activeTab: PendingTab =
    devState === "diferencias" ? "diferencias" : tab;

  const verificacionCount = data.verificacion.total;
  const diferenciasCount = data.diferenciasPadron.total;
  const currentItems =
    activeTab === "verificacion"
      ? data.verificacion.items
      : data.diferenciasPadron.items;
  const currentTotal =
    activeTab === "verificacion" ? verificacionCount : diferenciasCount;

  const dataState = devState
    ? devState === "cargando"
      ? "cargando"
      : devState === "error"
        ? "error"
        : devState === "vacio"
          ? "vacio"
          : "ok"
    : !apiReady || (pendingQuery.isError && !pendingQuery.data)
      ? "error"
      : !pendingQuery.data
        ? "cargando"
        : currentTotal === 0
          ? "vacio"
          : "ok";

  return {
    devState,
    dataState,
    activeTab,
    setTab,
    data,
    verificacionCount,
    diferenciasCount,
    currentItems,
    currentTotal,
    successBanner,
    dismissSuccessBanner: () => setSuccessBanner(null),
    errorToast,
    dismissErrorToast: () => setErrorToast(null),
    resolvedNotice,
    dismissResolvedNotice: () => setResolvedNotice(null),
    verificacionResolvedNotice,
    dismissVerificacionResolvedNotice: () =>
      setVerificacionResolvedNotice(null),
    dialogOpen,
    dialogDni,
    dialogNombre,
    dialogApellido,
    dialogMotivo,
    dialogError,
    dialogSubmitting,
    dialogFieldError,
    setDialogNombre: (value: string) => {
      setDialogNombre(value);
      setDialogFieldError(null);
    },
    setDialogApellido: (value: string) => {
      setDialogApellido(value);
      setDialogFieldError(null);
    },
    setDialogMotivo: (value: string) => {
      setDialogMotivo(value);
      setDialogFieldError(null);
    },
    openCorregir,
    closeCorregir,
    saveCorregir,
    aplicarPadron,
    mantenerActual,
    actionUserId,
    openRechazar,
    closeRechazar,
    confirmRechazar,
    rechazarOpen,
    rechazarDni,
    rechazarNombre,
    rechazarApellido,
    rechazarMotivo,
    rechazarError,
    rechazarSubmitting,
    rechazarFieldError,
    setRechazarMotivo: (value: string) => {
      setRechazarMotivo(value);
      setRechazarFieldError(null);
    },
    openVerificar,
    closeVerificar,
    confirmVerificar,
    verificarOpen,
    verificarDni,
    verificarNombre,
    verificarApellido,
    verificarError,
    verificarSubmitting,
    retry: load,
  };
}
