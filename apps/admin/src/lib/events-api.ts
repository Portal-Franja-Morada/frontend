import type {
  AdminContentStats,
  AdminEvent,
  AdminEventsPage,
  ContentEstado,
  CreateEventPayload,
  UpdateEventPayload,
} from "../types/content";
import { ADMIN_EVENTS_PAGE_LIMIT, ADMIN_LIST_FETCH_LIMIT } from "./constants";
import { apiFetch, readApiError } from "./api";

function isAdminEvent(data: unknown): data is AdminEvent {
  if (!data || typeof data !== "object") {
    return false;
  }
  const record = data as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.titulo === "string" &&
    typeof record.descripcion === "string"
  );
}

function isAdminEventsPage(data: unknown): data is AdminEventsPage {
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

type ListAdminEventsParams = {
  page: number;
  estado?: ContentEstado;
  q?: string;
  desde?: string;
  hasta?: string;
  solapa?: boolean;
  signal?: AbortSignal;
};

export function buildAdminEventsPath(
  params: Omit<ListAdminEventsParams, "signal">,
): string {
  const search = new URLSearchParams();
  search.set("page", String(params.page));
  search.set("limit", String(ADMIN_EVENTS_PAGE_LIMIT));
  if (params.estado) {
    search.set("estado", params.estado);
  }
  if (params.q) {
    search.set("q", params.q);
  }
  if (params.desde) {
    search.set("desde", params.desde);
  }
  if (params.hasta) {
    search.set("hasta", params.hasta);
  }
  if (params.solapa) {
    search.set("solapa", "true");
  }
  return `/admin/events?${search.toString()}`;
}

async function fetchAdminEventsPage(
  params: ListAdminEventsParams,
): Promise<AdminEventsPage> {
  const { signal, ...query } = params;
  const response = await apiFetch(buildAdminEventsPath(query), { signal });
  if (!response.ok) {
    throw await readApiError(response);
  }
  const data: unknown = await response.json();
  if (!isAdminEventsPage(data)) {
    throw new Error("Respuesta de eventos inválida");
  }
  return data;
}

export async function listAdminEvents(
  params: ListAdminEventsParams,
): Promise<AdminEventsPage> {
  return fetchAdminEventsPage(params);
}

const CALENDAR_MAX_PAGES = 10;

/** Todos los eventos del admin con `inicio` en `[desde, hasta)`, borradores incluidos. */
export async function listAdminEventsInRange(
  desde: string,
  hasta: string,
  signal?: AbortSignal,
): Promise<AdminEvent[]> {
  const first = await fetchAdminEventsPage({
    page: 1,
    desde,
    hasta,
    solapa: true,
    signal,
  });
  const events: AdminEvent[] = [...first.items];
  let page = 2;

  while (events.length < first.total && page <= CALENDAR_MAX_PAGES) {
    const data = await fetchAdminEventsPage({
      page,
      desde,
      hasta,
      solapa: true,
      signal,
    });
    events.push(...data.items);
    page += 1;
  }

  return events;
}

export async function fetchAdminEventsStats(
  signal?: AbortSignal,
): Promise<AdminContentStats> {
  const [totalPage, publicadosPage, borradoresPage] = await Promise.all([
    fetchAdminEventsPage({ page: 1, signal }),
    fetchAdminEventsPage({ page: 1, estado: "publicado", signal }),
    fetchAdminEventsPage({ page: 1, estado: "borrador", signal }),
  ]);
  return {
    total: totalPage.total,
    publicados: publicadosPage.total,
    borradores: borradoresPage.total,
  };
}

export async function createEvent(
  body: CreateEventPayload,
): Promise<AdminEvent> {
  const response = await apiFetch("/admin/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
  const data: unknown = await response.json();
  if (!isAdminEvent(data)) {
    throw new Error("Respuesta de evento inválida");
  }
  return data;
}

export async function updateEvent(
  id: string,
  body: UpdateEventPayload,
): Promise<AdminEvent> {
  const response = await apiFetch(`/admin/events/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
  const data: unknown = await response.json();
  if (!isAdminEvent(data)) {
    throw new Error("Respuesta de evento inválida");
  }
  return data;
}

export async function deleteEvent(id: string): Promise<void> {
  const response = await apiFetch(`/admin/events/${id}`, {
    method: "DELETE",
  });
  if (response.status === 204) {
    return;
  }
  throw await readApiError(response);
}

export async function publishEvent(id: string): Promise<AdminEvent> {
  const response = await apiFetch(`/admin/events/${id}/publicar`, {
    method: "POST",
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
  const data: unknown = await response.json();
  if (!isAdminEvent(data)) {
    throw new Error("Respuesta de publicación inválida");
  }
  return data;
}

export async function fetchAdminEventById(
  id: string,
): Promise<AdminEvent | null> {
  let page = 1;

  for (;;) {
    const response = await apiFetch(
      `/admin/events?page=${page}&limit=${ADMIN_LIST_FETCH_LIMIT}`,
    );
    if (!response.ok) {
      throw await readApiError(response);
    }
    const data: unknown = await response.json();
    if (!isAdminEventsPage(data)) {
      throw new Error("Respuesta de eventos inválida");
    }
    const found = data.items.find((item) => item.id === id);
    if (found) {
      return found;
    }
    const pages = Math.ceil(data.total / ADMIN_LIST_FETCH_LIMIT);
    if (page >= pages || data.total === 0) {
      return null;
    }
    page += 1;
  }
}
