import { afterEach, describe, expect, it, vi } from "vitest";
import {
  NOT_ADMIN_MESSAGE,
  NotAdminError,
  STUDENT_PORTAL_REDIRECT_MESSAGE,
  StudentPortalRedirectError,
  redirectToStudentPortal,
  studentPortalPerfilUrl,
} from "./auth-redirect";

describe("studentPortalPerfilUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("usa VITE_WEB_URL sin barra final", () => {
    vi.stubEnv("VITE_WEB_URL", "http://portal.test/");
    expect(studentPortalPerfilUrl()).toBe("http://portal.test/perfil");
  });
});

describe("auth redirect errors", () => {
  it("StudentPortalRedirectError conserva mensaje y URL", () => {
    const error = new StudentPortalRedirectError();
    expect(error.name).toBe("StudentPortalRedirectError");
    expect(error.message).toBe(STUDENT_PORTAL_REDIRECT_MESSAGE);
    expect(error.redirectUrl).toMatch(/\/perfil$/);
  });

  it("NotAdminError usa el mensaje de admin", () => {
    const error = new NotAdminError();
    expect(error.name).toBe("NotAdminError");
    expect(error.message).toBe(NOT_ADMIN_MESSAGE);
  });
});

describe("redirectToStudentPortal", () => {
  it("navega al portal estudiante", () => {
    const assign = vi.fn();
    vi.stubGlobal("window", { location: { assign } });
    vi.stubEnv("VITE_WEB_URL", "http://portal.test");

    redirectToStudentPortal();

    expect(assign).toHaveBeenCalledWith("http://portal.test/perfil");
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
});
