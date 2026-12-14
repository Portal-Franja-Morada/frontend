import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ReportProblemButton } from "./ReportProblemButton";
import { StudentFooter } from "./StudentFooter";

describe("StudentFooter", () => {
  it("muestra el link de reportar en la fila de utilidades del pie", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/simulador"]}>
        <StudentFooter reportProblem={<ReportProblemButton />} />
      </MemoryRouter>,
    );
    expect(html).toContain("Reportar un problema");
    expect(html).toContain("Términos y Condiciones");
    expect(html).toContain("https://www.instagram.com/franjamoradaecounne/");
    expect(html).toContain(
      "Instagram de Franja Morada (se abre en una pestaña nueva)",
    );
    expect(html).toContain("underline");
    expect(html).toContain("min-h-11");
    // el modal no está abierto: solo se ve el disparador
    expect(html).not.toContain("¿Qué pasó?");
  });

  it("sin el prop no hay link (por ejemplo, cuenta sin acceso al portal)", () => {
    const html = renderToStaticMarkup(<StudentFooter />);
    expect(html).not.toContain("Reportar un problema");
  });
});
