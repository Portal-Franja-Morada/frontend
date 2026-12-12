import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { SimuladorPage } from "./SimuladorPage";

vi.mock("../hooks/use-auth", () => ({
  useAuth: () => ({ user: null }),
}));

vi.mock("../hooks/use-simulador-page", () => ({
  useSimuladorPage: () => ({
    careers: [],
    carrera: null,
    anio: 2027,
    mes: 2,
    sinCarrera: true,
    data: null,
    isLoading: false,
    isError: false,
    error: null,
    retry: () => undefined,
    selectCarrera: () => undefined,
    selectAnio: () => undefined,
    selectMes: () => undefined,
  }),
}));

vi.mock("../components/StudentLayout", () => ({
  StudentLayout: ({ children }: { children: React.ReactNode }) => children,
}));

describe("SimuladorPage", () => {
  it("muestra aviso sin carrera con link a importar SIU", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <SimuladorPage />
      </MemoryRouter>,
    );
    expect(html).toContain("No tenés una carrera cargada");
    expect(html).toContain('href="/importar-siu"');
    expect(html).toContain("Ir a importar");
  });
});
