import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch } from "./auth-api";
import { lookupDni } from "./verification-api";

// Solo se simula la red (apiFetch); el resto de auth-api es el real.
vi.mock("./auth-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./auth-api")>()),
  apiFetch: vi.fn(),
}));

function respond(status: number, body?: unknown) {
  vi.mocked(apiFetch).mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
}

describe("lookupDni", () => {
  afterEach(() => {
    vi.mocked(apiFetch).mockReset();
  });

  it("devuelve el nombre del padrón cuando el DNI figura", async () => {
    respond(200, { estado: "en_padron", nombreCompleto: "Ana Gómez" });
    await expect(lookupDni("30111222")).resolves.toEqual({
      estado: "en_padron",
      nombreCompleto: "Ana Gómez",
    });
  });

  it("distingue un DNI que no figura", async () => {
    respond(200, { estado: "no_en_padron" });
    await expect(lookupDni("30111222")).resolves.toEqual({
      estado: "no_en_padron",
    });
  });

  it.each([404, 405, 501, 500, 502, 503])(
    "cae al formulario de hoy con %i, sin lanzar",
    async (status) => {
      respond(status, { error: { code: "X" } });
      await expect(lookupDni("30111222")).resolves.toEqual({
        estado: "no_disponible",
      });
    },
  );

  it("cae al formulario de hoy si falla la red", async () => {
    vi.mocked(apiFetch).mockRejectedValue(new TypeError("red"));
    await expect(lookupDni("30111222")).resolves.toEqual({
      estado: "no_disponible",
    });
  });

  it("cae al formulario de hoy si la respuesta no tiene la forma del contrato", async () => {
    respond(200, { estado: "en_padron" });
    await expect(lookupDni("30111222")).resolves.toEqual({
      estado: "no_disponible",
    });
    respond(200, { otra: "cosa" });
    await expect(lookupDni("30111222")).resolves.toEqual({
      estado: "no_disponible",
    });
  });

  it.each([400, 401, 403, 429])(
    "lanza el error de la persona con %i",
    async (status) => {
      respond(status, { error: { code: "ALGO", message: "mensaje" } });
      await expect(lookupDni("30111222")).rejects.toBeInstanceOf(ApiError);
    },
  );
});
