import { describe, expect, it } from "vitest";
import {
  buildPushNotificationContent,
  isIosWithoutStandalone,
  isPushBrowserSupported,
  pushNotificationBody,
  resolvePushUiPhase,
  urlBase64ToUint8Array,
  type PushUiInput,
} from "./push-logic";

describe("urlBase64ToUint8Array", () => {
  it("decodifica una clave VAPID en base64url", () => {
    const bytes = urlBase64ToUint8Array("QUJD");
    expect(Array.from(bytes)).toEqual([65, 66, 67]);
  });

  it("maneja padding implícito", () => {
    const bytes = urlBase64ToUint8Array("YQ");
    expect(Array.from(bytes)).toEqual([97]);
  });
});

describe("isPushBrowserSupported", () => {
  it("requiere service worker, PushManager y Notification", () => {
    expect(
      isPushBrowserSupported({
        serviceWorker: true,
        pushManager: true,
        notification: true,
      }),
    ).toBe(true);
    expect(
      isPushBrowserSupported({
        serviceWorker: false,
        pushManager: true,
        notification: true,
      }),
    ).toBe(false);
    expect(
      isPushBrowserSupported({
        serviceWorker: true,
        pushManager: false,
        notification: true,
      }),
    ).toBe(false);
    expect(
      isPushBrowserSupported({
        serviceWorker: true,
        pushManager: true,
        notification: false,
      }),
    ).toBe(false);
  });
});

describe("isIosWithoutStandalone", () => {
  it("detecta iPhone en Safari sin modo standalone", () => {
    const ua =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
    expect(isIosWithoutStandalone(ua, false)).toBe(true);
    expect(isIosWithoutStandalone(ua, true)).toBe(false);
  });

  it("no aplica en Android Chrome", () => {
    const ua =
      "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36";
    expect(isIosWithoutStandalone(ua, false)).toBe(false);
  });
});

function readyInput(overrides: Partial<PushUiInput> = {}): PushUiInput {
  return {
    browserSupported: true,
    serverEnabled: true,
    iosWithoutStandalone: false,
    permission: "default",
    subscribed: false,
    busy: false,
    ...overrides,
  };
}

describe("resolvePushUiPhase", () => {
  it("oculta cuando el navegador o el servidor no soportan push", () => {
    expect(resolvePushUiPhase(readyInput({ browserSupported: false }))).toBe(
      "hidden",
    );
    expect(resolvePushUiPhase(readyInput({ serverEnabled: false }))).toBe(
      "hidden",
    );
  });

  it("muestra la ayuda de iOS sin standalone", () => {
    expect(resolvePushUiPhase(readyInput({ iosWithoutStandalone: true }))).toBe(
      "ios_install_hint",
    );
  });

  it("refleja permiso bloqueado y suscripción activa", () => {
    expect(resolvePushUiPhase(readyInput({ permission: "denied" }))).toBe(
      "blocked",
    );
    expect(resolvePushUiPhase(readyInput({ subscribed: true }))).toBe(
      "enabled",
    );
    expect(resolvePushUiPhase(readyInput({ subscribed: false }))).toBe(
      "disabled",
    );
  });

  it("muestra cargando mientras faltan datos o hay una acción en curso", () => {
    expect(resolvePushUiPhase(readyInput({ serverEnabled: null }))).toBe(
      "loading",
    );
    expect(resolvePushUiPhase(readyInput({ subscribed: null }))).toBe(
      "loading",
    );
    expect(resolvePushUiPhase(readyInput({ busy: true }))).toBe("loading");
  });
});

describe("pushNotificationBody", () => {
  it.each([
    ["novedad", "Nueva novedad"],
    ["evento", "Nuevo evento"],
    ["otro", "Tenés una nueva actualización"],
  ] as const)("%s → %s", (tipo, body) => {
    expect(pushNotificationBody(tipo)).toBe(body);
  });
});

describe("buildPushNotificationContent", () => {
  it("arma título y cuerpo según el tipo del payload", () => {
    expect(
      buildPushNotificationContent({
        tipo: "evento",
        titulo: "Charla campus",
        url: "https://franja.test/eventos/charla-campus",
      }),
    ).toEqual({
      title: "Charla campus",
      body: "Nuevo evento",
      url: "https://franja.test/eventos/charla-campus",
    });
  });

  it("usa un aviso genérico si el payload es inválido", () => {
    expect(buildPushNotificationContent({ tipo: "foo" })).toEqual({
      title: "Franja Morada",
      body: "Tenés una nueva actualización",
      url: null,
    });
  });
});
