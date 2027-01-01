import type { PublicEvent, PublicEventsPage } from "../types/content";
import { EVENTS_PAGE_LIMIT, FETCH_TIMEOUT_MS } from "./constants";
import { getApiBaseUrl } from "./fetch-home";

function isPublicEventsPage(data: unknown): data is PublicEventsPage {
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

export async function fetchPublicEvents(
  baseUrl: string,
  page: number,
): Promise<PublicEventsPage> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const url = new URL(`${baseUrl}/public/events`);
    url.searchParams.set("page", String(page));
    url.searchParams.set("limit", String(EVENTS_PAGE_LIMIT));

    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!isPublicEventsPage(data)) {
      throw new Error("Respuesta inválida");
    }

    return data;
  } finally {
    clearTimeout(timeout);
  }
}

export { getApiBaseUrl };

/** URL de `/public/events` para un rango `[desde, hasta)` de un mes del calendario. */
export function buildEventsRangeUrl(
  baseUrl: string,
  desde: string,
  hasta: string,
  page: number,
  limit: number,
): URL {
  const url = new URL(`${baseUrl}/public/events`);
  url.searchParams.set("desde", desde);
  url.searchParams.set("hasta", hasta);
  // Trae también las marcas de día completo que empiezan antes del mes.
  url.searchParams.set("solapa", "true");
  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(limit));
  return url;
}

const RANGE_PAGE_LIMIT = 50;
const RANGE_MAX_PAGES = 10;

async function fetchEventsRangePage(url: URL): Promise<PublicEventsPage> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data: unknown = await response.json();
    if (!isPublicEventsPage(data)) {
      throw new Error("Respuesta inválida");
    }

    return data;
  } finally {
    clearTimeout(timeout);
  }
}

/** Todos los eventos publicados con `inicio` en `[desde, hasta)`. */
export async function fetchPublicEventsInRange(
  baseUrl: string,
  desde: string,
  hasta: string,
): Promise<PublicEvent[]> {
  const first = await fetchEventsRangePage(
    buildEventsRangeUrl(baseUrl, desde, hasta, 1, RANGE_PAGE_LIMIT),
  );
  const events: PublicEvent[] = [...first.items];
  let page = 2;

  while (events.length < first.total && page <= RANGE_MAX_PAGES) {
    const data = await fetchEventsRangePage(
      buildEventsRangeUrl(baseUrl, desde, hasta, page, RANGE_PAGE_LIMIT),
    );
    events.push(...data.items);
    page += 1;
  }

  return events;
}
