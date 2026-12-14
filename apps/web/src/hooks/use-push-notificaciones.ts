import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchVapidPublicKey } from "../lib/push-api";
import {
  getCurrentPushSubscription,
  readBrowserPushCapabilities,
  readDisplayModeStandalone,
  readNotificationPermission,
  subscribeToPush,
  unsubscribeFromPush,
} from "../lib/push-client";
import {
  isIosWithoutStandalone,
  isPushBrowserSupported,
  resolvePushUiPhase,
} from "../lib/push-logic";

export function usePushNotificaciones(enabled: boolean) {
  const browserCapabilities = useMemo(() => readBrowserPushCapabilities(), []);
  const browserSupported = isPushBrowserSupported(browserCapabilities);
  const iosWithoutStandalone = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    return isIosWithoutStandalone(
      navigator.userAgent,
      readDisplayModeStandalone(),
    );
  }, []);

  const [serverEnabled, setServerEnabled] = useState<boolean | null>(null);
  const [vapidPublicKey, setVapidPublicKey] = useState<string | null>(null);
  const [permission, setPermission] = useState<
    NotificationPermission | "default" | "granted" | "denied" | null
  >(browserSupported ? readNotificationPermission() : null);
  const [subscribed, setSubscribed] = useState<boolean | null>(
    browserSupported ? null : false,
  );
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const refreshSubscription = useCallback(async () => {
    if (!enabled || !browserSupported) return;
    try {
      const subscription = await getCurrentPushSubscription();
      setSubscribed(subscription !== null);
    } catch {
      setSubscribed(false);
    }
  }, [browserSupported, enabled]);

  useEffect(() => {
    if (!enabled || !browserSupported) {
      setServerEnabled(false);
      setSubscribed(false);
      return;
    }

    let cancelled = false;

    void (async () => {
      const publicKey = await fetchVapidPublicKey();
      if (cancelled) return;
      if (!publicKey) {
        setServerEnabled(false);
        setSubscribed(false);
        return;
      }
      setServerEnabled(true);
      setVapidPublicKey(publicKey);
      setPermission(readNotificationPermission());
      await refreshSubscription();
    })();

    return () => {
      cancelled = true;
    };
  }, [browserSupported, enabled, refreshSubscription]);

  const phase = resolvePushUiPhase({
    browserSupported,
    serverEnabled,
    iosWithoutStandalone,
    permission,
    subscribed,
    busy,
  });

  const enable = useCallback(async () => {
    if (!vapidPublicKey) return;
    setActionError(null);
    setBusy(true);
    try {
      await subscribeToPush(vapidPublicKey);
      setPermission(readNotificationPermission());
      setSubscribed(true);
    } catch (error) {
      setPermission(readNotificationPermission());
      if (error instanceof Error && error.message === "PERMISSION_DENIED") {
        setActionError(null);
      } else {
        setActionError(
          "No pudimos activar los avisos. Probá de nuevo en unos segundos.",
        );
      }
      await refreshSubscription();
    } finally {
      setBusy(false);
    }
  }, [refreshSubscription, vapidPublicKey]);

  const disable = useCallback(async () => {
    setActionError(null);
    setBusy(true);
    try {
      await unsubscribeFromPush();
      setSubscribed(false);
    } catch {
      setActionError(
        "No pudimos desactivar los avisos. Probá de nuevo en unos segundos.",
      );
      await refreshSubscription();
    } finally {
      setBusy(false);
    }
  }, [refreshSubscription]);

  return {
    phase,
    actionError,
    enable,
    disable,
  };
}
