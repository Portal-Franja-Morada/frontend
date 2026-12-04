import type {
  ReporteAdmin,
  ReportesPage,
  ReporteEstado,
} from "../types/reportes";
import { ADMIN_REPORTES_PAGE_LIMIT } from "./constants";
import { apiFetch, readApiError } from "./api";

function isReportesPage(data: unknown): data is ReportesPage {
  if (!data || typeof data !== "object") {
    return false;
  }
  const record = data as Record<string, unknown>;
  return (
    Array.isArray(record.items) &&
    typeof record.page === "number" &&
    typeof record.total === "number"
  );
}

function isReporteAdmin(data: unknown): data is ReporteAdmin {
  if (!data || typeof data !== "object") {
    return false;
  }
  const record = data as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.mensaje === "string" &&
    typeof record.estado === "string"
  );
}

type ListReportesParams = {
  page: number;
  estado?: ReporteEstado;
};

function buildReportesPath(params: ListReportesParams): string {
  const search = new URLSearchParams();
  search.set("page", String(params.page));
  search.set("limit", String(ADMIN_REPORTES_PAGE_LIMIT));
  if (params.estado) {
    search.set("estado", params.estado);
  }
  return `/admin/reportes?${search.toString()}`;
}

export async function listReportes(
  params: ListReportesParams,
): Promise<ReportesPage> {
  const response = await apiFetch(buildReportesPath(params));
  if (!response.ok) {
    throw await readApiError(response);
  }
  const data: unknown = await response.json();
  if (!isReportesPage(data)) {
    throw new Error("Respuesta de reportes inválida");
  }
  return data;
}

export async function resolveReporte(id: string): Promise<ReporteAdmin> {
  const response = await apiFetch(`/admin/reportes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado: "resuelto" }),
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
  const data: unknown = await response.json();
  if (!isReporteAdmin(data)) {
    throw new Error("Respuesta de reporte inválida");
  }
  return data;
}
