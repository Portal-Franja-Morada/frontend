import { useQuery } from "@tanstack/react-query";
import { getApiBaseUrl } from "../lib/api";
import { adminQueryKeys } from "../lib/query-keys";
import { listAdminPosts } from "../lib/posts-api";
import { listReportes } from "../lib/reportes-api";
import { fetchAdminPending } from "../lib/usuarios-api";

export type PanelCount = {
  /** `undefined` mientras carga o si falló. */
  value: number | undefined;
  loading: boolean;
  error: boolean;
};

function toCount(query: {
  data: number | undefined;
  isPending: boolean;
  isError: boolean;
}): PanelCount {
  return {
    value: query.data,
    loading: query.isPending,
    error: query.isError,
  };
}

/**
 * Contadores del panel. Cada uno es una consulta independiente y usa las mismas
 * funciones de API y la misma clave de caché (guardan la respuesta completa y
 * el número sale de `select`) que el listado al que lleva la tarjeta. Reportes solo se pide a SUPER_ADMIN, como la ruta.
 */
export function usePanelCounts(options: { includeReportes: boolean }) {
  const enabled = Boolean(getApiBaseUrl());

  const borradores = useQuery({
    queryKey: adminQueryKeys.posts.list({ page: 1, q: "", estado: "borrador" }),
    queryFn: ({ signal }) =>
      listAdminPosts({ page: 1, estado: "borrador", signal }),
    select: (data) => data.total,
    enabled,
  });

  const pendientes = useQuery({
    queryKey: adminQueryKeys.pending,
    queryFn: ({ signal }) => fetchAdminPending(signal),
    select: (data) => data.verificacion.total,
    enabled,
  });

  const reportes = useQuery({
    queryKey: adminQueryKeys.reportes.nuevos,
    queryFn: () => listReportes({ page: 1, estado: "nuevo" }),
    select: (data) => data.total,
    enabled: enabled && options.includeReportes,
  });

  return {
    borradores: toCount(borradores),
    pendientes: toCount(pendientes),
    reportes: toCount(reportes),
    retry: () => {
      for (const q of [borradores, pendientes, reportes]) {
        if (q.isError) {
          void q.refetch();
        }
      }
    },
  };
}
