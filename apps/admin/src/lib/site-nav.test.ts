import { afterEach, describe, expect, it, vi } from "vitest";
import { getLandingSiteUrl } from "./constants";
import { landingNavLinks } from "./site-nav";

describe("landingNavLinks", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("arma URLs absolutas con VITE_LANDING_URL", () => {
    vi.stubEnv("VITE_LANDING_URL", "https://franja.vercel.app/");
    expect(getLandingSiteUrl()).toBe("https://franja.vercel.app");
    expect(landingNavLinks()).toEqual([
      { label: "Inicio", href: "https://franja.vercel.app/" },
      { label: "Novedades", href: "https://franja.vercel.app/novedades" },
      { label: "Eventos", href: "https://franja.vercel.app/eventos" },
      { label: "Beneficios", href: "https://franja.vercel.app/registro" },
    ]);
  });
});
