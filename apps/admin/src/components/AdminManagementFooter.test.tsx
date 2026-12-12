import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AdminManagementFooter } from "./AdminManagementFooter";
import { ReportProblemButton } from "./ReportProblemButton";

describe("AdminManagementFooter", () => {
  it("muestra el link de reportar en la fila de utilidades del pie del panel", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/reportes"]}>
        <AdminManagementFooter
          user={null}
          reportProblem={<ReportProblemButton />}
        />
      </MemoryRouter>,
    );
    expect(html).toContain("Reportar un problema");
    expect(html).toContain("Política de Privacidad");
    expect(html).toContain("underline");
    expect(html).not.toContain("¿Qué pasó?");
  });

  it("sin el prop no hay link", () => {
    const html = renderToStaticMarkup(<AdminManagementFooter user={null} />);
    expect(html).not.toContain("Reportar un problema");
  });
});
