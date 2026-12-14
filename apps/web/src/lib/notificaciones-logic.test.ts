import { describe, expect, it } from "vitest";
import {
  canShowNotificacionesCampanita,
  formatNotificacionBadge,
  formatNotificacionRelativeTime,
  notificacionCampanitaAriaLabel,
  notificacionDestinoUrl,
  notificacionTipoEtiqueta,
  shouldHideCampanitaPorEstado,
  shouldPollNotificaciones,
  unreadIdsAtOpen,
} from "./notificaciones-logic";

describe("formatNotificacionBadge", () => {
  it.each([
    [0, null],
    [1, "1"],
    [9, "9"],
    [10, "9+"],
    [99, "9+"],
  ] as const)("noLeidas=%i → %s", (count, expected) => {
    expect(formatNotificacionBadge(count)).toBe(expected);
  });
});

describe("notificacionCampanitaAriaLabel", () => {
  it("describe la cantidad sin leer", () => {
    expect(notificacionCampanitaAriaLabel(0)).toBe(
      "Notificaciones, sin nuevas",
    );
    expect(notificacionCampanitaAriaLabel(3)).toBe(
      "Notificaciones, 3 sin leer",
    );
    expect(notificacionCampanitaAriaLabel(12)).toBe(
      "Notificaciones, más de 9 sin leer",
    );
  });
});

describe("notificacionTipoEtiqueta", () => {
  it.each([
    ["novedad", "Novedad"],
    ["evento", "Evento"],
  ] as const)("%s → %s", (tipo, label) => {
    expect(notificacionTipoEtiqueta(tipo)).toBe(label);
  });
});

describe("formatNotificacionRelativeTime", () => {
  const now = new Date("2026-12-13T22:00:00.000Z");

  it("formatea minutos y horas en español", () => {
    expect(
      formatNotificacionRelativeTime("2026-12-13T21:58:00.000Z", now),
    ).toBe("hace 2 min");
    expect(
      formatNotificacionRelativeTime("2026-12-13T20:00:00.000Z", now),
    ).toBe("hace 2 h");
    expect(
      formatNotificacionRelativeTime("2026-12-11T22:00:00.000Z", now),
    ).toBe("hace 2 d");
  });

  it("usa 'ahora' para publicaciones recientes", () => {
    expect(
      formatNotificacionRelativeTime("2026-12-13T21:59:30.000Z", now),
    ).toBe("ahora");
  });
});

describe("shouldPollNotificaciones", () => {
  it("solo hace polling con la pestaña visible", () => {
    expect(shouldPollNotificaciones(true)).toBe(true);
    expect(shouldPollNotificaciones(false)).toBe(false);
  });
});

describe("shouldHideCampanitaPorEstado", () => {
  it.each([401, 403, 404])("oculta ante %i", (status) => {
    expect(shouldHideCampanitaPorEstado(status)).toBe(true);
  });

  it.each([200, 500, 429])("no oculta ante %i", (status) => {
    expect(shouldHideCampanitaPorEstado(status)).toBe(false);
  });
});

describe("canShowNotificacionesCampanita", () => {
  it("todos los roles que usan el portal estudiantil", () => {
    expect(canShowNotificacionesCampanita("STUDENT")).toBe(true);
    expect(canShowNotificacionesCampanita("VERIFIED_STUDENT")).toBe(true);
    expect(canShowNotificacionesCampanita("ADMIN")).toBe(true);
    expect(canShowNotificacionesCampanita("SUPER_ADMIN")).toBe(true);
    expect(canShowNotificacionesCampanita("PUBLIC")).toBe(false);
  });
});

describe("notificacionDestinoUrl", () => {
  it("prefija href relativos con la landing", () => {
    expect(notificacionDestinoUrl("/novedades/foo", "https://franja.app")).toBe(
      "https://franja.app/novedades/foo",
    );
  });
});

describe("unreadIdsAtOpen", () => {
  it("captura ids no leídos al abrir", () => {
    expect(
      unreadIdsAtOpen([
        { id: "a", noLeida: true },
        { id: "b", noLeida: false },
      ]),
    ).toEqual(new Set(["a"]));
  });
});
