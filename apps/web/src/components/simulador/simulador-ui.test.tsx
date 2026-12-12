import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AvanceComparativa } from "./AvanceComparativa";
import { ListadosMaterias } from "./ListadosMaterias";
import { simuladorResponse } from "./simulador-fixtures";

describe("ListadosMaterias", () => {
  it("cuenta reconocidas por la longitud de la lista, no por avanceDestino", () => {
    const data = simuladorResponse({
      reconocidas: [
        {
          codigo: "OPT-A",
          nombre: "Optativa A",
          origenes: ["MAT-1"],
          pendienteConfirmacion: false,
        },
        {
          codigo: "OPT-B",
          nombre: "Optativa B",
          origenes: ["MAT-2"],
          pendienteConfirmacion: false,
        },
      ],
      avanceDestino: {
        materias: { aprobadas: 1, total: 30, porcentaje: 3.3 },
        creditos: null,
      },
    });
    const html = renderToStaticMarkup(<ListadosMaterias data={data} />);
    expect(html).toContain("Reconocidas");
    expect(html).toMatch(/Reconocidas[\s\S]*?>2</);
    expect(html).not.toContain("Mostrando");
  });
});

describe("AvanceComparativa", () => {
  const planOrigen = { carrera: "contador", anio: 2015 };
  const planDestino = { carrera: "contador", anio: 2026 };

  it("muestra créditos cuando el avance los incluye", () => {
    const html = renderToStaticMarkup(
      <AvanceComparativa
        planOrigen={planOrigen}
        planDestino={planDestino}
        avanceOrigen={{
          materias: { aprobadas: 10, total: 30, porcentaje: 33.3 },
          creditos: { aprobadas: 120, total: 240, porcentaje: 50 },
        }}
        avanceDestino={{
          materias: { aprobadas: 5, total: 30, porcentaje: 16.7 },
          creditos: { aprobadas: 60, total: 240, porcentaje: 25 },
        }}
      />,
    );
    expect(html).toContain("120 de 240 créditos");
    expect(html).toContain("60 de 240 créditos");
    expect(html).toContain("50,0 %");
    expect(html).toContain("25,0 %");
  });

  it("no muestra créditos cuando son null", () => {
    const html = renderToStaticMarkup(
      <AvanceComparativa
        planOrigen={planOrigen}
        planDestino={planDestino}
        avanceOrigen={{
          materias: { aprobadas: 10, total: 30, porcentaje: 33.3 },
          creditos: null,
        }}
        avanceDestino={{
          materias: { aprobadas: 5, total: 30, porcentaje: 16.7 },
          creditos: null,
        }}
      />,
    );
    expect(html).toContain("materias aprobadas");
    expect(html).not.toContain("créditos");
  });
});
