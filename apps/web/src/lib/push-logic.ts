export type PushNotificacionTipo = "novedad" | "evento";

export type NotificationPermissionState = "default" | "granted" | "denied";

export type PushUiPhase =
  | "hidden"
  | "ios_install_hint"
  | "loading"
  | "disabled"
  | "enabled"
  | "blocked";

export type PushUiInput = {
  browserSupported: boolean;
  serverEnabled: boolean | null;
  iosWithoutStandalone: boolean;
  permission: NotificationPermissionState | null;
  subscribed: boolean | null;
  busy: boolean;
};

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(base64, "base64"));
  }

  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let index = 0; index < raw.length; index += 1) {
    output[index] = raw.charCodeAt(index);
  }
  return output;
}

export function isPushBrowserSupported(capabilities: {
  serviceWorker: boolean;
  pushManager: boolean;
  notification: boolean;
}): boolean {
  return (
    capabilities.serviceWorker &&
    capabilities.pushManager &&
    capabilities.notification
  );
}

export function isIosWithoutStandalone(
  userAgent: string,
  displayModeStandalone: boolean,
): boolean {
  const isIosDevice =
    /\b(iPhone|iPod|iPad)\b/i.test(userAgent) ||
    (/\bMacintosh\b/i.test(userAgent) && /\bMobile\b/i.test(userAgent));
  if (!isIosDevice) return false;
  return !displayModeStandalone;
}

export function resolvePushUiPhase(input: PushUiInput): PushUiPhase {
  if (!input.browserSupported) return "hidden";
  if (input.serverEnabled === false) return "hidden";
  if (input.iosWithoutStandalone) return "ios_install_hint";
  if (
    input.busy ||
    input.serverEnabled === null ||
    input.subscribed === null ||
    input.permission === null
  ) {
    return "loading";
  }
  if (input.permission === "denied") return "blocked";
  if (input.subscribed) return "enabled";
  return "disabled";
}

export function pushNotificationBody(tipo: unknown): string {
  if (tipo === "novedad") return "Nueva novedad";
  if (tipo === "evento") return "Nuevo evento";
  return "Tenés una nueva actualización";
}

export type PushPayloadParsed = {
  titulo: string;
  url: string;
  tipo: PushNotificacionTipo;
};

export function parsePushNotificationPayload(
  data: unknown,
): PushPayloadParsed | null {
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  if (record.tipo !== "novedad" && record.tipo !== "evento") return null;
  if (typeof record.titulo !== "string" || record.titulo.trim().length === 0) {
    return null;
  }
  if (typeof record.url !== "string" || record.url.trim().length === 0) {
    return null;
  }
  try {
    const parsed = new URL(record.url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
  } catch {
    return null;
  }
  return {
    titulo: record.titulo.trim(),
    url: record.url.trim(),
    tipo: record.tipo,
  };
}

export function buildPushNotificationContent(data: unknown): {
  title: string;
  body: string;
  url: string | null;
} {
  const payload = parsePushNotificationPayload(data);
  if (!payload) {
    return {
      title: "Franja Morada",
      body: "Tenés una nueva actualización",
      url: null,
    };
  }
  return {
    title: payload.titulo,
    body: pushNotificationBody(payload.tipo),
    url: payload.url,
  };
}
