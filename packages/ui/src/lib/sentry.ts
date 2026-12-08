import * as Sentry from "@sentry/react";
import type {
  Breadcrumb,
  BreadcrumbHint,
  ErrorEvent,
  EventHint,
} from "@sentry/react";

const SENSITIVE_KEYS = new Set([
  "authorization",
  "cookie",
  "set-cookie",
  "email",
  "password",
  "token",
  "turnstiletoken",
  "dni",
  "nombre",
  "apellido",
  "legajo",
  "nota",
  "notas",
  "motivorechazo",
  "motivo_rechazo",
  "historial",
  "materias",
  "registros",
]);

const URL_BREADCRUMB_KEYS = ["url", "from", "to"] as const;

let enabled = false;

export function stripQueryString(url: string): string {
  const withoutQuery = url.split("?")[0] ?? url;
  const hashIndex = withoutQuery.indexOf("#");
  return hashIndex === -1 ? withoutQuery : withoutQuery.slice(0, hashIndex);
}

function scrubRecord(value: object): void {
  for (const key of Object.keys(value)) {
    const record = value as Record<string, unknown>;
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      delete record[key];
      continue;
    }
    const nested = record[key];
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      scrubRecord(nested);
    }
  }
}

export function scrubSentryBreadcrumb(
  breadcrumb: Breadcrumb,
  hint?: BreadcrumbHint,
): Breadcrumb | null {
  void hint;
  if (breadcrumb.category === "console") return null;

  if (
    breadcrumb.category === "fetch" ||
    breadcrumb.category === "xhr" ||
    breadcrumb.category === "navigation"
  ) {
    const data = breadcrumb.data;
    if (data && typeof data === "object") {
      const record = data as Record<string, unknown>;
      for (const key of URL_BREADCRUMB_KEYS) {
        const value = record[key];
        if (typeof value === "string") {
          record[key] = stripQueryString(value);
        }
      }
    }
  }

  return breadcrumb;
}

export function scrubSentryEvent(
  event: ErrorEvent,
  hint?: EventHint,
): ErrorEvent | null {
  void hint;
  if (event.request) {
    if (typeof event.request.url === "string") {
      event.request.url = stripQueryString(event.request.url);
    }
    if (event.request.headers) {
      for (const key of Object.keys(event.request.headers)) {
        if (SENSITIVE_KEYS.has(key.toLowerCase())) {
          delete event.request.headers[key];
        }
      }
    }
    delete event.request.cookies;
    delete event.request.data;
    delete event.request.query_string;
  }

  if (event.user) {
    const id = typeof event.user.id === "string" ? event.user.id : undefined;
    event.user = id ? { id } : {};
  }

  if (event.extra && typeof event.extra === "object") scrubRecord(event.extra);
  if (event.contexts && typeof event.contexts === "object")
    scrubRecord(event.contexts);

  return event;
}

function integrationsWithoutPerformanceOrReplay(
  defaults: ReturnType<typeof Sentry.getDefaultIntegrations>,
) {
  return defaults.filter(
    (integration) =>
      !["BrowserTracing", "Replay", "BrowserProfiling"].includes(
        integration.name,
      ),
  );
}

export function isSentryEnabled(): boolean {
  return enabled;
}

/** URL del tunnel en la API (`POST /monitoring`), misma base que `VITE_API_URL` de cada app. */
export function resolveSentryTunnel(
  apiUrl: string | undefined,
): string | undefined {
  const raw = apiUrl?.trim();
  if (!raw) {
    return undefined;
  }
  return `${raw.replace(/\/$/, "")}/monitoring`;
}

function readApiUrlForTunnel(): string | undefined {
  const raw = import.meta.env.VITE_API_URL?.trim();
  if (raw) {
    return raw.replace(/\/$/, "");
  }
  if (import.meta.env.DEV) {
    return "http://localhost:3000";
  }
  return undefined;
}

export function initSentry(): boolean {
  if (enabled) return true;

  const dsn = import.meta.env.VITE_SENTRY_DSN?.trim();
  if (!dsn) return false;

  const tunnel = resolveSentryTunnel(readApiUrlForTunnel());

  const options = {
    dsn,
    ...(tunnel ? { tunnel } : {}),
    environment: import.meta.env.MODE,
    tracesSampleRate: 0,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    beforeSend: scrubSentryEvent,
    beforeBreadcrumb: scrubSentryBreadcrumb,
  } as const;

  Sentry.init({
    ...options,
    integrations: integrationsWithoutPerformanceOrReplay(
      Sentry.getDefaultIntegrations(options),
    ),
  });

  enabled = true;
  return true;
}
