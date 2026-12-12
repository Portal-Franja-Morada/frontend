import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import {
  ImportSiuSuccessCard,
  labelIdiomaAcreditado,
} from "./ImportSiuSuccessCard";

const baseProps = {
  variant: "plan" as const,
  careerLine: "Contador público · Plan 2018",
  summary: "16 materias aprobadas · 1 regular · 2 cursando",
  warningsOpen: true,
  onToggleWarnings: vi.fn(),
};

describe("ImportSiuSuccessCard", () => {
  it("muestra idiomas acreditados con check y fuera de Revisá esto", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ImportSiuSuccessCard
          {...baseProps}
          idiomasAcreditados={["Inglés"]}
          warnings={["Materia no reconocida: ECON-999"]}
        />
      </MemoryRouter>,
    );

    expect(html).toContain(labelIdiomaAcreditado("Inglés"));
    expect(html).toContain("text-emerald-600");
    expect(html).toContain("Revisá esto (1)");
    expect(html).toContain(
      "Estas filas del PDF no las pudimos interpretar. No tenés que hacer ningún trámite: si algo no coincide, avisanos.",
    );
    expect(html.indexOf("Idioma acreditado")).toBeLessThan(
      html.indexOf("Revisá esto"),
    );
  });

  it("no muestra idiomas si el array viene vacío o no viene", () => {
    const sinCampo = renderToStaticMarkup(
      <MemoryRouter>
        <ImportSiuSuccessCard {...baseProps} warnings={["Aviso de lectura"]} />
      </MemoryRouter>,
    );
    expect(sinCampo).not.toContain("Idioma acreditado");

    const vacio = renderToStaticMarkup(
      <MemoryRouter>
        <ImportSiuSuccessCard
          {...baseProps}
          idiomasAcreditados={[]}
          warnings={["Aviso de lectura"]}
        />
      </MemoryRouter>,
    );
    expect(vacio).not.toContain("Idioma acreditado");
  });

  it("oculta Revisá esto cuando no hay advertencias", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <ImportSiuSuccessCard
          {...baseProps}
          idiomasAcreditados={["Inglés"]}
          warnings={[]}
        />
      </MemoryRouter>,
    );

    expect(html).toContain(labelIdiomaAcreditado("Inglés"));
    expect(html).not.toContain("Revisá esto");
    expect(html).not.toContain("no las pudimos interpretar");
  });
});
