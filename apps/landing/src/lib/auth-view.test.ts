import { describe, expect, it } from "vitest";
import { buildAuthUrl, viewFromPathname } from "./auth-view";

describe("viewFromPathname", () => {
  it("reconoce las dos rutas, con o sin barra final", () => {
    expect(viewFromPathname("/ingresar")).toBe("login");
    expect(viewFromPathname("/registro/")).toBe("register");
  });

  it("devuelve null para otras rutas", () => {
    expect(viewFromPathname("/")).toBeNull();
    expect(viewFromPathname("/eventos")).toBeNull();
  });
});

describe("buildAuthUrl", () => {
  it("conserva solo redirect", () => {
    expect(buildAuthUrl("register", "?redirect=/perfil&estado=error")).toBe(
      "/registro?redirect=%2Fperfil",
    );
  });

  it("sin query devuelve la ruta limpia", () => {
    expect(buildAuthUrl("login", "")).toBe("/ingresar");
  });
});
