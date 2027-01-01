import type { EventCalendarItem } from "@franja/ui/components/event-calendar";
import { monthRangeIso, todayKeyInArgentina } from "@franja/ui/lib/calendar";
import type { DataState } from "./data-state";
import { DEFAULT_NEWS_IMAGE } from "./constants";
import {
  formatPostDateLong,
  formatEventDateLong,
  endsNextDay,
  formatEventTimeRange,
} from "./dates";
import { formatEventsPeriodLabel } from "./events-period";
import { EventNotFoundError, fetchPublicEvent } from "./fetch-event";
import {
  fetchPublicEvents,
  fetchPublicEventsInRange,
  getApiBaseUrl,
} from "./fetch-events";
import { fetchPublicHome } from "./fetch-home";
import { PostNotFoundError, fetchPublicPost } from "./fetch-post";
import { fetchPublicPosts } from "./fetch-posts";
import { mapPublicEventToCalendarItem } from "./map-calendar-event";
import { mapPublicEventToListItem } from "./map-event";
import { mapHomeResponse } from "./map-home";
import { mapPublicPostToNewsItem } from "./map-post";
import {
  listRange,
  parseListPage,
  totalListPages,
  visiblePageNumbers,
} from "./pagination";
import { EVENTS_PAGE_LIMIT, POSTS_PAGE_LIMIT } from "./constants";
import type { AgendaEvent, EventListItem, NewsItem } from "../types/view";

const MISSING_API_URL_MESSAGE =
  "[@franja/landing] Falta PUBLIC_API_URL. Definila en apps/landing/.env para cargar datos del backend.";

const DOCUMENT_TITLE_SUFFIX = " | Franja Morada · Económicas";

export type HomeInitial = {
  events: AgendaEvent[];
  news: NewsItem[];
  eventsState: DataState;
  newsState: DataState;
};

export type NewsListInitial = {
  news: NewsItem[];
  dataState: DataState;
  page: number;
  total: number;
  pages: number;
  from: number;
  to: number;
  pageNumbers: number[];
  redirectTo?: string;
};

export type EventsListInitial = {
  events: EventListItem[];
  dataState: DataState;
  page: number;
  total: number;
  pages: number;
  from: number;
  to: number;
  pageNumbers: number[];
  periodLabel: string | null;
  redirectTo?: string;
};

export type CalendarInitial = {
  year: number;
  /** 0-11, como en `Date`. */
  month: number;
  events: EventCalendarItem[];
  dataState: DataState;
};

export type PostDetailView = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  image: string;
  imageAlt: string;
  gallery: string[];
  publishedAtLabel: string;
};

export type PostDetailInitial = {
  post: PostDetailView | null;
  dataState: DataState;
  documentTitle: string;
};

export type EventDetailView = {
  slug: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  gallery: string[];
  dateLabel: string;
  timeLabel: string;
  endsNextDay: boolean;
  location: string;
  googleCalendarUrl: string;
};

export type EventDetailInitial = {
  event: EventDetailView | null;
  dataState: DataState;
  documentTitle: string;
};

function readPreview(search: string): DataState | null {
  if (!import.meta.env.DEV) {
    return null;
  }
  const estado = new URLSearchParams(search).get("estado");
  if (estado === "cargando" || estado === "vacio" || estado === "error") {
    return estado;
  }
  return null;
}

function emptyRange(page: number) {
  return {
    page,
    total: 0,
    pages: 0,
    from: 0,
    to: 0,
    pageNumbers: [] as number[],
  };
}

function listMeta(page: number, total: number, pageSize: number) {
  const pages = totalListPages(total, pageSize);
  const range =
    total > 0 ? listRange(page, total, pageSize) : { from: 0, to: 0 };
  return {
    page,
    total,
    pages,
    from: range.from,
    to: range.to,
    pageNumbers: visiblePageNumbers(page, pages),
  };
}

export async function loadHome(search: string): Promise<HomeInitial> {
  const preview = readPreview(search);
  if (preview) {
    return { events: [], news: [], eventsState: preview, newsState: preview };
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    console.warn(MISSING_API_URL_MESSAGE);
    return { events: [], news: [], eventsState: "error", newsState: "error" };
  }

  try {
    const data = await fetchPublicHome(baseUrl);
    const mapped = mapHomeResponse(data);
    return {
      events: mapped.events,
      news: mapped.news,
      eventsState: mapped.events.length > 0 ? "ok" : "vacio",
      newsState: mapped.news.length > 0 ? "ok" : "vacio",
    };
  } catch {
    return { events: [], news: [], eventsState: "error", newsState: "error" };
  }
}

export async function loadNewsList(search: string): Promise<NewsListInitial> {
  const requestedPage = parseListPage(search);
  const preview = readPreview(search);
  if (preview) {
    return {
      news: [],
      dataState: preview,
      ...emptyRange(requestedPage),
    };
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    console.warn(MISSING_API_URL_MESSAGE);
    return { news: [], dataState: "error", ...emptyRange(requestedPage) };
  }

  try {
    const data = await fetchPublicPosts(baseUrl, requestedPage);
    const pages = totalListPages(data.total, POSTS_PAGE_LIMIT);
    if (data.total > 0 && data.items.length === 0 && pages > 0) {
      const href = pages <= 1 ? "/novedades" : `/novedades?page=${pages}`;
      return {
        news: [],
        dataState: "ok",
        redirectTo: href,
        ...emptyRange(requestedPage),
      };
    }

    const news = data.items.map(mapPublicPostToNewsItem);
    return {
      news,
      dataState: data.total === 0 ? "vacio" : "ok",
      ...listMeta(data.page, data.total, POSTS_PAGE_LIMIT),
    };
  } catch {
    return { news: [], dataState: "error", ...emptyRange(requestedPage) };
  }
}

export async function loadEventsList(
  search: string,
): Promise<EventsListInitial> {
  const requestedPage = parseListPage(search);
  const preview = readPreview(search);
  if (preview) {
    return {
      events: [],
      dataState: preview,
      periodLabel: null,
      ...emptyRange(requestedPage),
    };
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    console.warn(MISSING_API_URL_MESSAGE);
    return {
      events: [],
      dataState: "error",
      periodLabel: null,
      ...emptyRange(requestedPage),
    };
  }

  try {
    const data = await fetchPublicEvents(baseUrl, requestedPage);
    const pages = totalListPages(data.total, EVENTS_PAGE_LIMIT);
    if (data.total > 0 && data.items.length === 0 && pages > 0) {
      const href = pages <= 1 ? "/eventos" : `/eventos?page=${pages}`;
      return {
        events: [],
        dataState: "ok",
        periodLabel: null,
        redirectTo: href,
        ...emptyRange(requestedPage),
      };
    }

    const events = data.items.map(mapPublicEventToListItem);
    return {
      events,
      dataState: data.total === 0 ? "vacio" : "ok",
      periodLabel:
        events.length > 0
          ? formatEventsPeriodLabel(events.map((event) => event.inicio))
          : null,
      ...listMeta(data.page, data.total, EVENTS_PAGE_LIMIT),
    };
  } catch {
    return {
      events: [],
      dataState: "error",
      periodLabel: null,
      ...emptyRange(requestedPage),
    };
  }
}

export function currentArgentinaMonth(now: Date = new Date()): {
  year: number;
  month: number;
} {
  const [year, month] = todayKeyInArgentina(now).split("-").map(Number);
  return { year: year ?? 1970, month: (month ?? 1) - 1 };
}

/** Eventos del mes visible del calendario (rango `[desde, hasta)` en hora de Argentina). */
export async function fetchCalendarMonth(
  year: number,
  month: number,
): Promise<{ events: EventCalendarItem[]; dataState: DataState }> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    console.warn(MISSING_API_URL_MESSAGE);
    return { events: [], dataState: "error" };
  }

  try {
    const { desde, hasta } = monthRangeIso(year, month);
    const events = await fetchPublicEventsInRange(baseUrl, desde, hasta);
    return {
      events: events.map(mapPublicEventToCalendarItem),
      dataState: "ok",
    };
  } catch {
    return { events: [], dataState: "error" };
  }
}

export async function loadCalendarMonth(
  search: string,
): Promise<CalendarInitial> {
  const { year, month } = currentArgentinaMonth();
  const preview = readPreview(search);
  if (preview) {
    return { year, month, events: [], dataState: preview };
  }

  const loaded = await fetchCalendarMonth(year, month);
  return { year, month, ...loaded };
}

export async function loadPostDetail(
  slug: string,
  search: string,
): Promise<PostDetailInitial> {
  const fallbackTitle = `Novedad${DOCUMENT_TITLE_SUFFIX}`;
  const preview = readPreview(search);
  if (preview) {
    return { post: null, dataState: preview, documentTitle: fallbackTitle };
  }
  if (!slug || slug === "_") {
    return { post: null, dataState: "vacio", documentTitle: fallbackTitle };
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    console.warn(MISSING_API_URL_MESSAGE);
    return { post: null, dataState: "error", documentTitle: fallbackTitle };
  }

  try {
    const data = await fetchPublicPost(baseUrl, slug);
    const post: PostDetailView = {
      slug: data.slug,
      title: data.titulo,
      summary: data.resumen,
      body: data.cuerpo,
      image: data.imagenUrl ?? DEFAULT_NEWS_IMAGE,
      imageAlt: data.titulo,
      gallery: data.galeria.map((item) => item.url),
      publishedAtLabel: formatPostDateLong(data.publicadoAt),
    };
    return {
      post,
      dataState: "ok",
      documentTitle: `${post.title}${DOCUMENT_TITLE_SUFFIX}`,
    };
  } catch (error) {
    if (error instanceof PostNotFoundError) {
      return { post: null, dataState: "vacio", documentTitle: fallbackTitle };
    }
    return { post: null, dataState: "error", documentTitle: fallbackTitle };
  }
}

export async function loadEventDetail(
  slug: string,
  search: string,
): Promise<EventDetailInitial> {
  const fallbackTitle = `Evento${DOCUMENT_TITLE_SUFFIX}`;
  const preview = readPreview(search);
  if (preview) {
    return { event: null, dataState: preview, documentTitle: fallbackTitle };
  }
  if (!slug || slug === "_") {
    return { event: null, dataState: "vacio", documentTitle: fallbackTitle };
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    console.warn(MISSING_API_URL_MESSAGE);
    return { event: null, dataState: "error", documentTitle: fallbackTitle };
  }

  try {
    const data = await fetchPublicEvent(baseUrl, slug);
    const event: EventDetailView = {
      slug: data.slug,
      title: data.titulo,
      description: data.descripcion,
      image: data.imagenUrl ?? DEFAULT_NEWS_IMAGE,
      imageAlt: data.titulo,
      gallery: data.galeria.map((item) => item.url),
      dateLabel: formatEventDateLong(data.inicio),
      timeLabel: formatEventTimeRange(data.inicio, data.fin),
      endsNextDay: endsNextDay(data.inicio, data.fin),
      location: data.lugar,
      googleCalendarUrl: data.googleCalendarUrl,
    };
    return {
      event,
      dataState: "ok",
      documentTitle: `${event.title}${DOCUMENT_TITLE_SUFFIX}`,
    };
  } catch (error) {
    if (error instanceof EventNotFoundError) {
      return { event: null, dataState: "vacio", documentTitle: fallbackTitle };
    }
    return { event: null, dataState: "error", documentTitle: fallbackTitle };
  }
}
