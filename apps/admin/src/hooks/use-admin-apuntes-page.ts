import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, isNetworkError } from "../lib/api";
import { adminQueryKeys } from "../lib/query-keys";
import {
  deleteApunteLink,
  exportApuntesPlan,
  fetchApuntesPlan,
  upsertApunteLink,
  validateApuntesLink,
} from "../lib/apuntes-api";
import { fetchPublicCareers } from "../lib/careers-api";
import type { FieldError } from "../lib/form-validation";
import type { ApunteMateria } from "../types/apuntes";

type DataState = "idle" | "cargando" | "ok" | "error" | "vacio";

export type EditMateriaTarget = {
  codigo: string;
  nombre: string;
  link: string;
  tieneApuntes: boolean;
};

function apuntesLoadError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (isNetworkError(error)) {
    return "No pudimos cargar el banco de apuntes. Probá de nuevo.";
  }
  return "No pudimos cargar el banco de apuntes. Probá de nuevo.";
}

export function useAdminApuntesPage() {
  const queryClient = useQueryClient();
  const [selectedCarrera, setSelectedCarrera] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const [editTarget, setEditTarget] = useState<EditMateriaTarget | null>(null);
  const [editLink, setEditLink] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editFieldError, setEditFieldError] = useState<FieldError | null>(null);

  const careersQuery = useQuery({
    queryKey: adminQueryKeys.apuntes.careers,
    queryFn: async ({ signal }) => {
      const response = await fetchPublicCareers(signal);
      return response.items.filter((career) => career.planes.length > 0);
    },
  });

  const careers = careersQuery.data ?? [];
  const careersState: DataState = careersQuery.isPending
    ? "cargando"
    : careersQuery.isError
      ? "error"
      : careers.length === 0
        ? "vacio"
        : "ok";

  const planQuery = useQuery({
    queryKey: adminQueryKeys.apuntes.plan(
      selectedCarrera ?? "",
      selectedPlan ?? 0,
    ),
    queryFn: ({ signal }) =>
      fetchApuntesPlan(selectedCarrera!, selectedPlan!, signal),
    enabled: Boolean(selectedCarrera) && selectedPlan !== null,
    placeholderData: keepPreviousData,
  });

  const data = planQuery.data ?? null;
  const dataState: DataState =
    !selectedCarrera || selectedPlan === null
      ? "idle"
      : !data
        ? planQuery.isError
          ? "error"
          : "cargando"
        : planQuery.isPlaceholderData
          ? data.anios.length > 0
            ? "ok"
            : "cargando"
          : planQuery.isError
            ? "error"
            : data.anios.length > 0
              ? "ok"
              : "vacio";
  const dataError =
    planQuery.isError && !planQuery.isPlaceholderData
      ? apuntesLoadError(planQuery.error)
      : null;

  useEffect(() => {
    const items = careersQuery.data;
    if (!items || items.length === 0) return;
    const first = items[0]!;
    setSelectedCarrera((prev) => prev ?? first.slug);
    setSelectedPlan((prev) => prev ?? first.planes[0]!.anio);
  }, [careersQuery.data]);

  const career = useMemo(
    () => careers.find((c) => c.slug === selectedCarrera) ?? null,
    [careers, selectedCarrera],
  );

  const selectCareer = useCallback(
    (slug: string) => {
      setSelectedCarrera(slug);
      const item = careers.find((c) => c.slug === slug);
      setSelectedPlan(item?.planes[0]?.anio ?? null);
    },
    [careers],
  );

  const selectPlan = useCallback((anio: number) => {
    setSelectedPlan(anio);
  }, []);

  const retry = useCallback(() => {
    if (careersQuery.isError) {
      void careersQuery.refetch();
      return;
    }
    void planQuery.refetch();
  }, [careersQuery, planQuery]);

  const openEdit = useCallback((materia: ApunteMateria) => {
    setEditTarget({
      codigo: materia.codigo,
      nombre: materia.nombre,
      link: materia.link ?? "",
      tieneApuntes: materia.tieneApuntes,
    });
    setEditLink(materia.link ?? "");
    setEditError(null);
    setEditFieldError(null);
  }, []);

  const closeEdit = useCallback(() => {
    if (editSubmitting) return;
    setEditTarget(null);
    setEditLink("");
    setEditError(null);
  }, [editSubmitting]);

  const saveLink = useCallback(async () => {
    if (!editTarget || !selectedCarrera || selectedPlan === null) return;
    const validation = validateApuntesLink(editLink);
    if (validation) {
      setEditError(null);
      setEditFieldError({
        id: "apunte-link",
        label: "link",
        message: validation,
      });
      return;
    }
    setEditFieldError(null);

    setEditSubmitting(true);
    setEditError(null);
    try {
      await upsertApunteLink(
        selectedCarrera,
        selectedPlan,
        editTarget.codigo,
        editLink.trim(),
      );
      setEditTarget(null);
      await queryClient.invalidateQueries({
        queryKey: adminQueryKeys.apuntes.plan(selectedCarrera, selectedPlan),
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setEditError(error.message);
      } else if (isNetworkError(error)) {
        setEditError("No pudimos guardar el link. Probá de nuevo.");
      } else {
        setEditError("No pudimos guardar el link. Probá de nuevo.");
      }
    } finally {
      setEditSubmitting(false);
    }
  }, [editLink, editTarget, queryClient, selectedCarrera, selectedPlan]);

  const removeLink = useCallback(async () => {
    if (!editTarget || !selectedCarrera || selectedPlan === null) return;
    setEditSubmitting(true);
    setEditError(null);
    setEditFieldError(null);
    try {
      await deleteApunteLink(selectedCarrera, selectedPlan, editTarget.codigo);
      setEditTarget(null);
      await queryClient.invalidateQueries({
        queryKey: adminQueryKeys.apuntes.plan(selectedCarrera, selectedPlan),
      });
    } catch (error) {
      if (error instanceof ApiError) {
        setEditError(error.message);
      } else {
        setEditError("No pudimos quitar el link. Probá de nuevo.");
      }
    } finally {
      setEditSubmitting(false);
    }
  }, [editTarget, queryClient, selectedCarrera, selectedPlan]);

  const exportPlan = useCallback(async () => {
    if (!selectedCarrera || selectedPlan === null) return;
    setExporting(true);
    setExportError(null);
    try {
      const { filename, blob } = await exportApuntesPlan(
        selectedCarrera,
        selectedPlan,
      );
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      if (error instanceof ApiError) {
        setExportError(error.message);
      } else {
        setExportError("No pudimos exportar el plan. Probá de nuevo.");
      }
    } finally {
      setExporting(false);
    }
  }, [selectedCarrera, selectedPlan]);

  return {
    careers,
    careersState,
    career,
    selectedCarrera,
    selectedPlan,
    selectCareer,
    selectPlan,
    data,
    dataState,
    dataError,
    retry,
    exporting,
    exportError,
    exportPlan,
    editTarget,
    editLink,
    editError,
    editSubmitting,
    openEdit,
    closeEdit,
    editFieldError,
    setEditLink: (value: string) => {
      setEditLink(value);
      setEditFieldError(null);
    },
    saveLink,
    removeLink,
  };
}
