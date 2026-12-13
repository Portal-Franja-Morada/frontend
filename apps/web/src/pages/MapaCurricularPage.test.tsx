import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { IMPORTAR_PLAN_SIU_CTA } from "../components/ImportarPlanSiuEmptyState";
import { MapaCurricularPage } from "./MapaCurricularPage";

vi.mock("../hooks/use-auth", () => ({
  useAuth: () => ({
    user: {
      id: "u1",
      email: "a@test.com",
      rol: "VERIFIED_STUDENT",
      emailVerificado: true,
      verificacion: { estado: "verificado", motivo: null, motivoRechazo: null },
      perfil: {
        nombre: "Ana",
        apellido: "Pérez",
        nombreVisible: null,
        nombreParaMostrar: "Ana Pérez",
        carreras: [],
        estadoVerificacion: "verificado",
      },
    },
  }),
}));

vi.mock("../components/StudentLayout", () => ({
  StudentLayout: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("../hooks/use-mapa-curricular-page", () => ({
  useMapaCurricularPage: () => ({
    phase: "sin-carrera",
    loadState: "ready",
    showUnverified: false,
    devState: null,
    careers: [],
    activeCareer: null,
    data: null,
    retry: vi.fn(),
    selectCareer: vi.fn(),
    selectedMateria: null,
    setSelectedMateria: vi.fn(),
  }),
}));

describe("MapaCurricularPage", () => {
  it("muestra estado vacío con CTA a importar SIU", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <MapaCurricularPage />
      </MemoryRouter>,
    );

    expect(html).toContain(IMPORTAR_PLAN_SIU_CTA);
    expect(html).toContain('href="/importar-siu"');
  });
});
