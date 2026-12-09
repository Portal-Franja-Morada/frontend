import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ApiError, isNetworkError } from "../lib/api";
import {
  deleteImportedHistory,
  fetchAcademicHistory,
  patchAcademicRecord,
} from "../lib/academic-history-api";
import { studentQueryKeys } from "../lib/query-keys";
import {
  readHistorialDevState,
  type HistorialDevState,
} from "../lib/historial-dev-state";
import type {
  AcademicHistoryPatchBody,
  AcademicHistoryResponse,
  AcademicRecordItem,
} from "../types/academic-history";
import type { MeResponse, StudentCareer } from "../types/auth";

export type HistorialPhase =
  "loading" | "error" | "sin-plan" | "vacio" | "lista";

function demoHistory(): AcademicHistoryResponse {
  const registros: AcademicRecordItem[] = [
    {
      codigo: "EJ-101",
      nombre: "Materia 1A",
      estado: "aprobada",
      nota: 8,
      aplazos: [],
      fecha: "2026-12-15",
      acta: "1234",
      origen: "siu",
    },
    {
      codigo: "EJ-102",
      nombre: "Materia 1B",
      estado: "aprobada",
      nota: 7,
      aplazos: [2, 3],
      fecha: "2027-02-20",
      acta: "1301",
      origen: "siu",
    },
    {
      codigo: "EJ-103",
      nombre: "Materia 1C",
      estado: "aprobada",
      nota: 9,
      aplazos: [],
      fecha: "2027-07-10",
      acta: "1422",
      origen: "manual",
    },
    {
      codigo: "EJ-104",
      nombre: "Materia 1D",
      estado: "regular",
      nota: null,
      aplazos: [],
      fecha: "2027-07-05",
      acta: null,
      origen: "siu",
    },
    {
      codigo: "EJ-201",
      nombre: "Materia 2A",
      estado: "aprobada",
      nota: 6,
      aplazos: [4],
      fecha: "2027-02-18",
      acta: "1310",
      origen: "siu",
    },
    {
      codigo: "EJ-202",
      nombre: "Materia 2B",
      estado: "libre",
      nota: null,
      aplazos: [2],
      fecha: "2027-07-26",
      acta: "1450",
      origen: "siu",
    },
    {
      codigo: "EJ-203",
      nombre: "Materia 2C",
      estado: "cursando",
      nota: null,
      aplazos: [],
      fecha: null,
      acta: null,
      origen: "siu",
    },
  ];
  return {
    carrera: "contador",
    anioPlan: 2026,
    registros,
    ultimoImport: {
      importedAt: "2027-03-12T15:00:00.000Z",
      advertencias: ["Materia 3C no se pudo reconocer."],
      resumen: { importadas: 18, regulares: 4, cursando: 3, noReconocidas: 1 },
    },
    ultimoImportHistorial: {
      importedAt: "2027-03-20T12:00:00.000Z",
      advertencias: ["Aviso de ejemplo 1", "Aviso de ejemplo 2"],
      resumen: {
        filas: 30,
        aplazos: 6,
        materiasConAplazos: 4,
        fechasCompletadas: 22,
        noReconocidas: 2,
      },
    },
  };
}

function careersFromUser(user: MeResponse | null): StudentCareer[] {
  return user?.perfil?.carreras ?? [];
}

function devPhase(
  state: HistorialDevState,
): HistorialPhase | "sin-plan" | null {
  switch (state) {
    case "cargando":
      return "loading";
    case "error":
      return "error";
    case "vacio":
      return "vacio";
    case "sin-plan":
    case "sin-plan-sin-verificar":
      return "sin-plan";
    default:
      return "lista";
  }
}

function patchHistoryRecord(
  data: AcademicHistoryResponse,
  codigo: string,
  body: AcademicHistoryPatchBody,
): AcademicHistoryResponse {
  return {
    ...data,
    registros: data.registros.map((record) => {
      if (record.codigo !== codigo) return record;
      return {
        ...record,
        ...(body.estado !== undefined ? { estado: body.estado } : {}),
        ...(body.nota !== undefined ? { nota: body.nota } : {}),
        ...(body.aplazos !== undefined ? { aplazos: body.aplazos } : {}),
      };
    }),
  };
}

function historyMutationError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (isNetworkError(error)) {
    return "No pudimos guardar. Probá de nuevo.";
  }
  return "No pudimos guardar. Probá de nuevo.";
}

function deleteImportError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (isNetworkError(error)) {
    return "No pudimos borrar lo importado. Probá de nuevo.";
  }
  return "No pudimos borrar lo importado. Probá de nuevo.";
}

function derivePhase(
  careers: StudentCareer[],
  slug: string | null,
): HistorialPhase {
  if (careers.length === 0) return "vacio";
  const row = careers.find((c) => c.slug === (slug ?? careers[0]!.slug));
  if (!row?.anioPlan) return "sin-plan";
  return "lista";
}

export function useHistorialPage(user: MeResponse | null) {
  const devState = useMemo(
    () => (import.meta.env.DEV ? readHistorialDevState() : null),
    [],
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSlug = searchParams.get("carrera");

  const careers = useMemo(() => {
    if (
      devState &&
      devState !== "vacio" &&
      devState !== "sin-plan" &&
      devState !== "sin-plan-sin-verificar"
    ) {
      return [{ slug: "contador", nombre: "Contador Público", anioPlan: 2026 }];
    }
    return careersFromUser(user);
  }, [devState, user]);

  const activeCareer = useMemo(() => {
    const slug = selectedSlug ?? careers[0]?.slug ?? null;
    if (!slug) return null;
    return careers.find((c) => c.slug === slug) ?? null;
  }, [careers, selectedSlug]);

  const phase = useMemo((): HistorialPhase => {
    if (devState) {
      const forced = devPhase(devState);
      if (forced) return forced;
    }
    return derivePhase(careers, selectedSlug);
  }, [devState, careers, selectedSlug]);

  const [loadState] = useState<"loading" | "ready" | "error">(() => {
    if (devState === "cargando") return "loading";
    if (devState === "error") return "error";
    if (devState && devPhase(devState) === "lista") return "ready";
    if (devState && devPhase(devState)) return "ready";
    return "loading";
  });

  const [data] = useState<AcademicHistoryResponse | null>(() => {
    if (devState === "vacio") {
      return {
        carrera: "contador",
        anioPlan: 2026,
        registros: [],
        ultimoImport: null,
        ultimoImportHistorial: null,
      };
    }
    if (devState && devPhase(devState) === "lista") return demoHistory();
    return null;
  });

  const [savedBanner, setSavedBanner] = useState(devState === "guardado-ok");
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [editing, setEditing] = useState<AcademicRecordItem | null>(() =>
    devState === "editar" ? demoHistory().registros[1]! : null,
  );
  const [editDraft, setEditDraft] = useState<AcademicHistoryPatchBody | null>(
    null,
  );
  const [editError, setEditError] = useState<string | null>(null);
  const [editFormKey, setEditFormKey] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(
    devState === "confirmar-borrado",
  );

  const queryClient = useQueryClient();
  const historyQuery = useQuery({
    queryKey: studentQueryKeys.historial(activeCareer?.slug ?? ""),
    queryFn: ({ signal }) => fetchAcademicHistory(activeCareer!.slug, signal),
    enabled: !devState && phase === "lista" && Boolean(activeCareer?.slug),
    placeholderData: keepPreviousData,
  });
  const viewData = devState ? data : (historyQuery.data ?? null);
  const viewLoadState: "loading" | "ready" | "error" = devState
    ? loadState
    : phase !== "lista" || !activeCareer?.slug
      ? "ready"
      : historyQuery.data
        ? "ready"
        : historyQuery.isError
          ? "error"
          : "loading";

  const isEmpty = useMemo(() => {
    if (phase === "vacio") return true;
    if (!viewData) return false;
    return viewData.registros.length === 0 && !viewData.ultimoImport;
  }, [phase, viewData]);

  const invalidateHistorialAndMapa = useCallback(
    async (slug: string) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: studentQueryKeys.historial(slug),
        }),
        queryClient.invalidateQueries({ queryKey: studentQueryKeys.mapaAll }),
      ]);
    },
    [queryClient],
  );

  const saveRecordMutation = useMutation({
    mutationFn: async ({
      slug,
      codigo,
      body,
    }: {
      slug: string;
      codigo: string;
      body: AcademicHistoryPatchBody;
      record: AcademicRecordItem;
    }) => {
      await patchAcademicRecord(slug, codigo, body);
    },
    onMutate: async ({ slug, codigo, body, record }) => {
      setEditError(null);
      const queryKey = studentQueryKeys.historial(slug);
      await queryClient.cancelQueries({ queryKey });
      const previous =
        queryClient.getQueryData<AcademicHistoryResponse>(queryKey);
      if (previous) {
        queryClient.setQueryData(
          queryKey,
          patchHistoryRecord(previous, codigo, body),
        );
      }
      setEditing(null);
      return { previous, slug, queryKey, record, body };
    },
    onError: (error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(context.queryKey, context.previous);
      }
      if (context?.record) {
        setEditing(context.record);
        setEditDraft(context.body);
        setEditFormKey((key) => key + 1);
      }
      setEditError(historyMutationError(error));
    },
    onSuccess: () => {
      setSavedBanner(true);
      setEditDraft(null);
      setEditError(null);
    },
    onSettled: async (_data, _error, variables) => {
      await invalidateHistorialAndMapa(variables.slug);
    },
  });

  const deleteImportMutation = useMutation({
    mutationFn: async (slug: string) => {
      await deleteImportedHistory(slug);
    },
    onMutate: () => {
      setMutationError(null);
    },
    onSuccess: () => {
      setDeleteOpen(false);
    },
    onError: (error) => {
      setMutationError(deleteImportError(error));
    },
    onSettled: async (_data, _error, slug) => {
      await invalidateHistorialAndMapa(slug);
    },
  });

  const openEditing = useCallback((record: AcademicRecordItem) => {
    setEditDraft(null);
    setEditError(null);
    setEditing(record);
  }, []);

  const dismissEditing = useCallback(() => {
    setEditing(null);
    setEditDraft(null);
    setEditError(null);
  }, []);

  const saveRecord = useCallback(
    (codigo: string, body: AcademicHistoryPatchBody) => {
      if (devState) {
        setEditing(null);
        setEditDraft(null);
        setEditError(null);
        setSavedBanner(true);
        return;
      }
      if (!activeCareer?.slug) return;
      const record = viewData?.registros.find((item) => item.codigo === codigo);
      if (!record) return;
      saveRecordMutation.mutate({
        slug: activeCareer.slug,
        codigo,
        body,
        record,
      });
    },
    [activeCareer?.slug, devState, saveRecordMutation, viewData],
  );

  const confirmDelete = useCallback(() => {
    if (devState) {
      setDeleteOpen(false);
      return;
    }
    if (!activeCareer?.slug) return;
    deleteImportMutation.mutate(activeCareer.slug);
  }, [activeCareer?.slug, deleteImportMutation, devState]);

  const savingCodigo = saveRecordMutation.isPending
    ? (saveRecordMutation.variables?.codigo ?? null)
    : null;
  const saving = saveRecordMutation.isPending;
  const deleting = deleteImportMutation.isPending;

  const selectCareer = useCallback(
    (slug: string) => setSearchParams({ carrera: slug }),
    [setSearchParams],
  );

  const showUnverified = devState === "sin-plan-sin-verificar";

  return {
    devState,
    phase,
    careers,
    activeCareer,
    loadState: viewLoadState,
    data: viewData,
    isEmpty,
    savedBanner,
    dismissSavedBanner: () => setSavedBanner(false),
    editing,
    editDraft,
    editError,
    editFormKey,
    openEditing,
    dismissEditing,
    deleteOpen,
    setDeleteOpen,
    saving,
    savingCodigo,
    deleting,
    saveRecord,
    confirmDelete,
    mutationError,
    dismissMutationError: () => setMutationError(null),
    selectCareer,
    retry: () => {
      if (!devState) void historyQuery.refetch();
    },
    showUnverified,
  };
}
