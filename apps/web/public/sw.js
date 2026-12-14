const PORTAL_ICON = "/favicon.svg";

function parsePushPayload(data) {
  if (!data || typeof data !== "object") return null;
  if (data.tipo !== "novedad" && data.tipo !== "evento") return null;
  if (typeof data.titulo !== "string" || data.titulo.trim().length === 0) {
    return null;
  }
  if (typeof data.url !== "string" || data.url.trim().length === 0) {
    return null;
  }
  try {
    const parsed = new URL(data.url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
  } catch {
    return null;
  }
  return {
    titulo: data.titulo.trim(),
    url: data.url.trim(),
    tipo: data.tipo,
  };
}

function notificationBody(tipo) {
  if (tipo === "novedad") return "Nueva novedad";
  if (tipo === "evento") return "Nuevo evento";
  return "Tenés una nueva actualización";
}

function buildNotificationContent(data) {
  const payload = parsePushPayload(data);
  if (!payload) {
    return {
      title: "Franja Morada",
      body: "Tenés una nueva actualización",
      url: null,
    };
  }
  return {
    title: payload.titulo,
    body: notificationBody(payload.tipo),
    url: payload.url,
  };
}

self.addEventListener("push", (event) => {
  let data = null;
  try {
    data = event.data ? event.data.json() : null;
  } catch {
    data = null;
  }

  const content = buildNotificationContent(data);

  event.waitUntil(
    self.registration.showNotification(content.title, {
      body: content.body,
      icon: PORTAL_ICON,
      data: { url: content.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data && event.notification.data.url;
  if (typeof url !== "string" || url.length === 0) return;

  event.waitUntil(self.clients.openWindow(url).catch(() => undefined));
});
