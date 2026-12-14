import {
  deletePushSuscripcion,
  savePushSuscripcion,
  type PushSuscripcionBody,
} from "./push-api";
import { urlBase64ToUint8Array } from "./push-logic";

export const PUSH_SERVICE_WORKER_PATH = "/sw.js";

export function readBrowserPushCapabilities(): {
  serviceWorker: boolean;
  pushManager: boolean;
  notification: boolean;
} {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return { serviceWorker: false, pushManager: false, notification: false };
  }
  return {
    serviceWorker: "serviceWorker" in navigator,
    pushManager: "PushManager" in window,
    notification: "Notification" in window,
  };
}

export function readDisplayModeStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const navigatorWithStandalone = navigator as Navigator & {
    standalone?: boolean;
  };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    navigatorWithStandalone.standalone === true
  );
}

export function readNotificationPermission(): NotificationPermission | null {
  if (typeof Notification === "undefined") return null;
  return Notification.permission;
}

function subscriptionToBody(
  subscription: PushSubscription,
): PushSuscripcionBody | null {
  const json = subscription.toJSON();
  if (
    typeof json.endpoint !== "string" ||
    !json.keys ||
    typeof json.keys.p256dh !== "string" ||
    typeof json.keys.auth !== "string"
  ) {
    return null;
  }
  return {
    endpoint: json.endpoint,
    keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
  };
}

async function getRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null;
  const existing = await navigator.serviceWorker.getRegistration("/");
  if (existing) return existing;
  return navigator.serviceWorker.register(PUSH_SERVICE_WORKER_PATH, {
    scope: "/",
  });
}

export async function getCurrentPushSubscription(): Promise<PushSubscription | null> {
  const registration = await getRegistration();
  if (!registration) return null;
  return registration.pushManager.getSubscription();
}

export async function subscribeToPush(publicKey: string): Promise<void> {
  const registration = await getRegistration();
  if (!registration) {
    throw new Error("No se pudo registrar el service worker");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("PERMISSION_DENIED");
  }

  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
  });

  const body = subscriptionToBody(subscription);
  if (!body) {
    throw new Error("Suscripción inválida");
  }
  await savePushSuscripcion(body);
}

export async function unsubscribeFromPush(): Promise<void> {
  const subscription = await getCurrentPushSubscription();
  if (!subscription) return;

  const endpoint = subscription.endpoint;
  await subscription.unsubscribe();
  try {
    await deletePushSuscripcion(endpoint);
  } catch {
    // La suscripción local ya se eliminó.
  }
}

/** Best effort al cerrar sesión en un equipo compartido. */
export async function clearPushSubscriptionOnLogout(): Promise<void> {
  if (!readBrowserPushCapabilities().serviceWorker) return;
  try {
    await unsubscribeFromPush();
  } catch {
    // No bloquear el logout.
  }
}
