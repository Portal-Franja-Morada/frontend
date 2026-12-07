import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, isNetworkError } from "../lib/api";
import { studentQueryKeys } from "../lib/query-keys";
import { fetchApuntesPlan } from "../lib/apuntes-api";
import { fetchPublicCareers } from "../lib/careers-public-api";

type DataState = "idle" | "cargando" | "ok" | "error" | "vacio";

function apuntesLoadError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (isNetworkError(error)) {
    return "No pudimos cargar el banco de apuntes. Probá de nuevo.";
  }
  return "No pudimos cargar el banco de apuntes. Probá de nuevo.";
}

export function useApuntesPage() {
  const [selectedCarrera, setSelectedCarrera] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);
  const [soloConApuntes, setSoloConApuntes] = useState(false);

  const careersQuery = useQuery({
    queryKey: studentQueryKeys.apuntes.careers,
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
    queryKey: studentQueryKeys.apuntes.plan(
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

  const filteredAnios = useMemo(() => {
    if (!data) return [];
    if (!soloConApuntes) return data.anios;
    return data.anios
      .map((grupo) => ({
        ...grupo,
        materias: grupo.materias.filter((m) => m.tieneApuntes),
      }))
      .filter((grupo) => grupo.materias.length > 0);
  }, [data, soloConApuntes]);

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
    soloConApuntes,
    setSoloConApuntes,
    filteredAnios,
  };
}
