import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AvancePlanCerrado } from "./AvancePlanCerrado";
import { AvanceComparativa } from "./AvanceComparativa";
import { CalendarioPlanes } from "./CalendarioPlanes";
import { ListadosMaterias } from "./ListadosMaterias";
import {
  AYUDA_RECOMENDACIONES,
  AYUDA_RECOMENDACION_TRIGGER,
  AyudaRecomendacionesContenido,
} from "./RecomendacionAyuda";
import { RecomendacionCard } from "./RecomendacionCard";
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

describe("ListadosMaterias desplegables", () => {
  it("arranca con los tres listados abiertos", () => {
    const html = renderToStaticMarkup(
      <ListadosMaterias data={simuladorResponse()} />,
    );
    const estados = [...html.matchAll(/aria-expanded="(true|false)"/g)].map(
      (m) => m[1],
    );
    expect(estados).toEqual(["true", "true", "true"]);
  });

  it("cada listado vacío muestra su aviso en vez de una lista en blanco", () => {
    const html = renderToStaticMarkup(
      <ListadosMaterias data={simuladorResponse()} />,
    );
    expect(html.match(/No hay materias en esta categoría\./g)).toHaveLength(3);
    expect(html).not.toContain("<ul");
  });
});

describe("AvancePlanCerrado", () => {
  it("avisa que el plan anterior ya no se dicta", () => {
    const html = renderToStaticMarkup(
      <AvancePlanCerrado
        planOrigen={{ carrera: "contador", anio: 2018 }}
        planDestino={{ carrera: "contador", anio: 2026 }}
      />,
    );
    expect(html).toContain("ya no se dicta");
    expect(html).toContain("Plan 2026");
    expect(html).not.toContain("materias aprobadas");
  });
});

describe("CalendarioPlanes", () => {
  it("resalta 2031 y muestra guión si el plan viejo no dicta nada", () => {
    const data = simuladorResponse();
    const html = renderToStaticMarkup(
      <CalendarioPlanes
        calendario={data.recomendacion.calendario}
        anioDecision={2031}
        planOrigen={data.planOrigen}
        planDestino={data.planDestino}
      />,
    );
    expect(html).toContain("AÑO DE DECISIÓN");
    expect(html).toContain(">2031<");
    expect(html).toContain(">—<");
  });
});

describe("ListadosMaterias taller", () => {
  it("muestra el nombre de la materia faltante del taller", () => {
    const data = simuladorResponse({
      parciales: [
        {
          codigo: "P26-101",
          nombre: "Álgebra",
          origenes: ["P18-01", "P18-02"],
          motivo: "taller",
          faltantes: ["P18-02"],
          faltantesDetalle: [
            { codigo: "P18-02", nombre: "Cálculo Diferencial e Integral" },
          ],
          pendienteConfirmacion: false,
        },
      ],
    });
    const html = renderToStaticMarkup(<ListadosMaterias data={data} />);
    expect(html).toContain(
      "Te falta el taller de Cálculo Diferencial e Integral",
    );
    expect(html).not.toContain("Te falta aprobar:");
    expect(html).not.toContain("P26-101");
    expect(html).toContain("P18-01");
  });
});

describe("ListadosMaterias origenesDetalle", () => {
  it("muestra nombres de origen con backend nuevo (1:1 y 2:1)", () => {
    const data = simuladorResponse({
      reconocidas: [
        {
          codigo: "P26-103",
          nombre: "Contabilidad I",
          origenes: ["P18-06"],
          origenesDetalle: [
            { codigo: "P18-06", nombre: "Fundamentos de Economía" },
          ],
          pendienteConfirmacion: false,
        },
      ],
      parciales: [
        {
          codigo: "P26-101",
          nombre: "Álgebra",
          origenes: ["P18-01", "P18-02"],
          origenesDetalle: [
            { codigo: "P18-01", nombre: "Álgebra y Geometría Analítica" },
            { codigo: "P18-02", nombre: "Cálculo Diferencial e Integral" },
          ],
          motivo: "taller",
          faltantes: ["P18-02"],
          faltantesDetalle: [
            { codigo: "P18-02", nombre: "Cálculo Diferencial e Integral" },
          ],
          pendienteConfirmacion: false,
        },
      ],
    });
    const html = renderToStaticMarkup(<ListadosMaterias data={data} />);
    expect(html).toContain("Origen: Fundamentos de Economía");
    expect(html).toContain(
      "Origen: Álgebra y Geometría Analítica · Cálculo Diferencial e Integral",
    );
    expect(html).not.toContain("P18-06");
    expect(html).not.toContain("P18-01");
  });

  it("si nombre === codigo en origenesDetalle, muestra el código", () => {
    const data = simuladorResponse({
      reconocidas: [
        {
          codigo: "P26-999",
          nombre: "Materia destino",
          origenes: ["X-01"],
          origenesDetalle: [{ codigo: "X-01", nombre: "X-01" }],
          pendienteConfirmacion: false,
        },
      ],
    });
    const html = renderToStaticMarkup(<ListadosMaterias data={data} />);
    expect(html).toContain("Origen: X-01");
  });
});

describe("ListadosMaterias visibilidad", () => {
  it("oculta el código del destino pero muestra orígenes sin nombre en el índice", () => {
    const data = simuladorResponse({
      reconocidas: [
        {
          codigo: "P26-103",
          nombre: "Contabilidad I",
          origenes: ["P18-06"],
          pendienteConfirmacion: false,
        },
      ],
    });
    const html = renderToStaticMarkup(<ListadosMaterias data={data} />);
    expect(html).toContain("Contabilidad I");
    expect(html).not.toContain("P26-103");
    expect(html).toContain("Origen:");
    expect(html).toContain("P18-06");
  });
});

describe("RecomendacionCard", () => {
  it('muestra "Te reconocen:" en oportunidades antes de cambiar', () => {
    const data = simuladorResponse({
      recomendacion: {
        ...simuladorResponse().recomendacion,
        oportunidadesAntesDeCambiar: [
          {
            codigo: "P18-06",
            nombre: "Fundamentos de Economía",
            anio: 1,
            destinoCodigo: "P26-103",
            destinoNombre: "Contabilidad I",
          },
        ],
      },
    });
    const html = renderToStaticMarkup(
      <RecomendacionCard
        recomendacion={data.recomendacion}
        planOrigen={data.planOrigen}
        planDestino={data.planDestino}
      />,
    );
    expect(html).toContain("Te reconocen: Contabilidad I");
    expect(html).not.toContain("Suma a");
    expect(html).not.toContain("P26-103");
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

describe("ayuda de la recomendación", () => {
  it("la tarjeta ofrece la ayuda de las recomendaciones", () => {
    const data = simuladorResponse();
    const html = renderToStaticMarkup(
      <RecomendacionCard
        recomendacion={data.recomendacion}
        planOrigen={data.planOrigen}
        planDestino={data.planDestino}
      />,
    );
    expect(html).toContain(AYUDA_RECOMENDACION_TRIGGER);
  });

  it("explica los tres tipos de recomendación y qué los dispara", () => {
    expect(Object.keys(AYUDA_RECOMENDACIONES).sort()).toEqual([
      "cambiar",
      "esperar",
      "terminar",
    ]);
    const html = renderToStaticMarkup(<AyudaRecomendacionesContenido />);
    for (const item of Object.values(AYUDA_RECOMENDACIONES)) {
      expect(html).toContain(item.etiqueta);
      expect(html).toContain(item.significado);
      for (const motivo of item.motivos) expect(html).toContain(motivo);
    }
  });
});
