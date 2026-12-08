import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AdminHeader } from "./AdminHeader";

vi.mock("../lib/constants", () => ({
  getLandingSiteUrl: () => "https://landing.test",
}));

vi.mock("../lib/site-nav", () => ({
  landingNavLinks: () => [
    { label: "Inicio", href: "https://landing.test/" },
    { label: "Novedades", href: "https://landing.test/novedades" },
  ],
}));

describe("AdminHeader", () => {
  it("usa grid de 3 columnas para centrar el nav", () => {
    const html = renderToStaticMarkup(<AdminHeader hideLoginButton />);
    expect(html).toContain("grid-cols-[1fr_auto_1fr]");
  });

  it("no renderiza Ingresar con hideLoginButton", () => {
    const html = renderToStaticMarkup(<AdminHeader hideLoginButton />);
    expect(html).not.toContain(">Ingresar<");
    expect(html).not.toContain('href="https://landing.test/ingresar"');
  });

  it("renderiza Ingresar sin hideLoginButton", () => {
    const html = renderToStaticMarkup(<AdminHeader />);
    expect(html).toContain(">Ingresar<");
    expect(html).toContain('href="https://landing.test/ingresar"');
  });
});
