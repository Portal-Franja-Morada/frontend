import { describe, expect, it, vi } from "vitest";
import type { StudentCareer } from "../types/auth";
import {
  assignmentsForRemove,
  canRemoveCareer,
  clearRemoveErrorForSlug,
  draftAfterServerRefresh,
  executeRemoveCareer,
  resolveRemoveRequest,
  setRemoveErrorForSlug,
} from "./mis-carreras-logic";

const contador: StudentCareer = {
  slug: "contador",
  nombre: "Contador Público",
  anioPlan: 2018,
};
const economia: StudentCareer = {
  slug: "economia",
  nombre: "Licenciatura en Economía",
  anioPlan: 2018,
};

describe("mis-carreras-logic — quitar carrera", () => {
  it("confirmar quitar llama PUT con lista del servidor y refresh", async () => {
    const updateStudentCareers = vi.fn().mockResolvedValue(undefined);
    const refresh = vi.fn().mockResolvedValue(undefined);

    const result = await executeRemoveCareer({
      careerToRemove: economia,
      serverCareers: [contador, economia],
      devMode: false,
      updateStudentCareers,
      refresh,
    });

    expect(result).toEqual({ status: "removed", slug: "economia" });
    expect(updateStudentCareers).toHaveBeenCalledWith([
      { carrera: "contador", anioPlan: 2018 },
    ]);
    expect(refresh).toHaveBeenCalledWith({ silent: true });
  });

  it("cancelar no llama PUT ni refresh", async () => {
    const updateStudentCareers = vi.fn();
    const refresh = vi.fn();

    const result = await executeRemoveCareer({
      careerToRemove: null,
      serverCareers: [contador, economia],
      devMode: false,
      updateStudentCareers,
      refresh,
    });

    expect(result).toEqual({ status: "skipped" });
    expect(updateStudentCareers).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
    expect(resolveRemoveRequest([contador, economia], "economia")).toEqual(
      economia,
    );
  });

  it("si PUT falla la carrera sigue en el servidor y se devuelve el error", async () => {
    const updateStudentCareers = vi
      .fn()
      .mockRejectedValue(new Error("No pudimos guardar"));
    const refresh = vi.fn();

    const result = await executeRemoveCareer({
      careerToRemove: economia,
      serverCareers: [contador, economia],
      devMode: false,
      updateStudentCareers,
      refresh,
    });

    expect(result).toEqual({
      status: "failed",
      slug: "economia",
      error: "No pudimos guardar",
    });
    expect(refresh).not.toHaveBeenCalled();
    expect(assignmentsForRemove([contador, economia], "economia")).toEqual([
      { carrera: "contador", anioPlan: 2018 },
    ]);
  });

  it("con una sola carrera no se puede quitar", () => {
    expect(canRemoveCareer([contador])).toBe(false);
    expect(resolveRemoveRequest([contador], "contador")).toBeNull();
    expect(assignmentsForRemove([contador], "contador")).toBeNull();
  });

  it("tras quitar y recargar usuario la carrera ya no está", async () => {
    const updateStudentCareers = vi.fn().mockResolvedValue(undefined);
    const refresh = vi.fn().mockResolvedValue(undefined);
    const serverBefore = [contador, economia];

    const result = await executeRemoveCareer({
      careerToRemove: economia,
      serverCareers: serverBefore,
      devMode: false,
      updateStudentCareers,
      refresh,
    });

    expect(result.status).toBe("removed");

    const serverAfter = serverBefore.filter((c) => c.slug !== "economia");
    const draft = draftAfterServerRefresh(serverAfter);

    expect(draft.map((c) => c.slug)).toEqual(["contador"]);
    expect(draft.map((c) => c.slug)).not.toContain("economia");
  });

  it("limpia y asigna errores por ítem", () => {
    const withError = setRemoveErrorForSlug(
      {},
      "economia",
      "No pudimos guardar",
    );
    expect(withError.economia).toBe("No pudimos guardar");
    expect(clearRemoveErrorForSlug(withError, "economia")).toEqual({});
  });
});
