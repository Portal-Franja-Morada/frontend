import { describe, expect, it } from "vitest";
import { validatePostLoginRedirectPath } from "./login-redirect";

const ORIGIN = "https://franjamorada.example";

describe("validatePostLoginRedirectPath", () => {
  it("acepta paths relativos válidos", () => {
    expect(validatePostLoginRedirectPath("/perfil", ORIGIN)).toBe("/perfil");
    expect(validatePostLoginRedirectPath("/novedades?page=2", ORIGIN)).toBe(
      "/novedades?page=2",
    );
    expect(validatePostLoginRedirectPath("/eventos#detalle", ORIGIN)).toBe(
      "/eventos#detalle",
    );
  });

  it("rechaza open redirect y esquemas peligrosos", () => {
    expect(validatePostLoginRedirectPath("//evil.com", ORIGIN)).toBeNull();
    expect(validatePostLoginRedirectPath("/\\evil.com", ORIGIN)).toBeNull();
    expect(validatePostLoginRedirectPath("/%2f%2fevil.com", ORIGIN)).toBeNull();
    expect(
      validatePostLoginRedirectPath("https://evil.com", ORIGIN),
    ).toBeNull();
    expect(validatePostLoginRedirectPath("/@evil.com", ORIGIN)).toBeNull();
  });

  it("rechaza null, vacío y paths sin barra inicial", () => {
    expect(validatePostLoginRedirectPath(null, ORIGIN)).toBeNull();
    expect(validatePostLoginRedirectPath("   ", ORIGIN)).toBeNull();
    expect(validatePostLoginRedirectPath("perfil", ORIGIN)).toBeNull();
  });
});
