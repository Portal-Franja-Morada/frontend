import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ApiError, isNetworkError } from "../lib/api";
import { studentQueryKeys } from "../lib/query-keys";
import { fetchApuntesPlan } from "../lib/apuntes-api";
import { fetchPublicCareers } from "../lib/careers-public-api";
import type { CareersResponse } from "../types/apuntes";

type DataState = "idle" | "cargando" | "ok" | "error" | "vacio";
type CareerItem = CareersResponse["items"][number];

function apuntesLoadError(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (isNetworkError(error)) {
    return "No pudimos cargar el banco de apuntes. Probá de nuevo.";
  }
  return "No pudimos cargar el banco de apuntes. Probá de nuevo.";
}

function resolveApuntesSelection(
  careers: CareerItem[],
  carreraParam: string | null,
  planParam: string | null,
): { carrera: string; plan: number } | null {
  if (careers.length === 0) return null;

  const career =
    careers.find((item) => item.slug === carreraParam) ?? careers[0]!;
  const defaultPlan = career.planes[0];
  if (!defaultPlan) return null;

  const parsedPlan = planParam ? Number(planParam) : Number.NaN;
  const plan =
    career.planes.find((item) => item.anio === parsedPlan) ?? defaultPlan;

  return { carrera: career.slug, plan: plan.anio };
}

function selectionMatchesParams(
  selection: { carrera: string; plan: number },
  carreraParam: string | null,
  planParam: string | null,
): boolean {
  return (
    carreraParam === selection.carrera && planParam === String(selection.plan)
  );
}

export function useApuntesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const carreraParam = searchParams.get("carrera");
  const planParam = searchParams.get("plan");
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

  const selection = useMemo(
    () => resolveApuntesSelection(careers, carreraParam, planParam),
    [careers, carreraParam, planParam],
  );

  useEffect(() => {
    if (!selection) return;
    if (selectionMatchesParams(selection, carreraParam, planParam)) return;
    setSearchParams(
      { carrera: selection.carrera, plan: String(selection.plan) },
      { replace: true },
    );
  }, [carreraParam, planParam, selection, setSearchParams]);

  const selectedCarrera = selection?.carrera ?? null;
  const selectedPlan = selection?.plan ?? null;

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

  const career = useMemo(
    () => careers.find((c) => c.slug === selectedCarrera) ?? null,
    [careers, selectedCarrera],
  );

  const selectCareer = useCallback(
    (slug: string) => {
      const item = careers.find((c) => c.slug === slug);
      const plan = item?.planes[0]?.anio;
      if (!plan) return;
      setSearchParams(
        { carrera: slug, plan: String(plan) },
        { replace: false },
      );
    },
    [careers, setSearchParams],
  );

  const selectPlan = useCallback(
    (anio: number) => {
      if (!selectedCarrera) return;
      setSearchParams(
        { carrera: selectedCarrera, plan: String(anio) },
        { replace: false },
      );
    },
    [selectedCarrera, setSearchParams],
  );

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
