import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchSimulador } from "../lib/simulador-api";
import { studentQueryKeys } from "../lib/query-keys";
import {
  parseSimuladorAnio,
  parseSimuladorMes,
} from "../lib/simulador-options";
import type { MeResponse, StudentCareer } from "../types/auth";
import type { SimuladorMesEvaluado } from "../types/simulador";

export function useSimuladorPage(user: MeResponse | null) {
  const [searchParams, setSearchParams] = useSearchParams();
  const careers: StudentCareer[] = useMemo(
    () => user?.perfil?.carreras ?? [],
    [user],
  );

  const requested = searchParams.get("carrera");
  const carrera =
    careers.find((c) => c.slug === requested)?.slug ?? careers[0]?.slug ?? null;
  const anio = parseSimuladorAnio(searchParams.get("anio"));
  const mes = parseSimuladorMes(searchParams.get("mes"));

  const query = useQuery({
    queryKey: studentQueryKeys.simulador(carrera ?? "", anio, mes),
    queryFn: ({ signal }) =>
      fetchSimulador({ carrera: carrera ?? undefined, anio, mes }, signal),
    enabled: carrera !== null,
    placeholderData: keepPreviousData,
  });

  const update = useCallback(
    (patch: Record<string, string>) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, value] of Object.entries(patch)) next.set(key, value);
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const sinCarrera = carrera === null;

  return {
    careers,
    carrera,
    anio,
    mes,
    sinCarrera,
    data: query.data ?? null,
    isLoading: !sinCarrera && query.isPending,
    /** Se ve el resultado anterior mientras llega el de la nueva selección. */
    isUpdating: query.isPlaceholderData,
    isError: query.isError && (!query.data || query.isPlaceholderData),
    error: query.error,
    retry: () => void query.refetch(),
    selectCarrera: (slug: string) => update({ carrera: slug }),
    selectAnio: (value: number) => update({ anio: String(value) }),
    selectMes: (value: SimuladorMesEvaluado) => update({ mes: String(value) }),
  };
}
