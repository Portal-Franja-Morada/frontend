import { describe, expect, it } from "vitest";
import { adminNavItems, visibleAdminNavItems } from "./admin-nav";

describe("visibleAdminNavItems", () => {
  it("oculta Reportes y Administradores para ADMIN", () => {
    const labels = visibleAdminNavItems("ADMIN").map((item) => item.label);
    expect(labels).not.toContain("Reportes");
    expect(labels).not.toContain("Administradores");
    expect(labels).toContain("Novedades");
  });

  it("incluye Reportes y Administradores para SUPER_ADMIN", () => {
    const labels = visibleAdminNavItems("SUPER_ADMIN").map(
      (item) => item.label,
    );
    expect(labels).toContain("Reportes");
    expect(labels).toContain("Administradores");
  });

  it("expone Reportes como ítem solo de superadmin en el menú completo", () => {
    const reportes = adminNavItems.find((item) => item.label === "Reportes");
    expect(reportes?.superAdminOnly).toBe(true);
  });
});
