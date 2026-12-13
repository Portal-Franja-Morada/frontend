import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { IMPORTAR_PLAN_SIU_CTA } from "../components/ImportarPlanSiuEmptyState";
import { removeCareerDialogMessage } from "../components/RemoveCareerDialog";
import type { StudentCareer } from "../types/auth";
import { MisCarrerasPage } from "./MisCarrerasPage";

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

const refresh = vi.fn();

function baseVm(overrides: Record<string, unknown> = {}) {
  return {
    devState: null,
    loadState: "ready" as const,
    draft: [contador, economia],
    serverCareers: [contador, economia],
    atLimit: false,
    dirty: false,
    savedBanner: false,
    dismissSavedBanner: vi.fn(),
    saving: false,
    saveError: null,
    careerToRemove: null,
    requestRemoveCareer: vi.fn(),
    cancelRemoveCareer: vi.fn(),
    confirmRemoveCareer: vi.fn(),
    removingSlug: null,
    removeErrors: {},
    save: vi.fn(),
    showUnverifiedAdd: false,
    ...overrides,
  };
}

vi.mock("../hooks/use-auth", () => ({
  useAuth: () => ({
    user: {
      id: "u1",
      email: "a@test.com",
      rol: "VERIFIED_STUDENT",
      emailVerificado: true,
      verificacion: {
        estado: "verificado",
        motivo: null,
        motivoRechazo: null,
      },
      perfil: {
        nombre: "Ana",
        apellido: "Pérez",
        nombreVisible: null,
        nombreParaMostrar: "Ana Pérez",
        carreras: [contador, economia],
        estadoVerificacion: "verificado",
      },
    },
    refresh,
  }),
}));

vi.mock("../components/StudentLayout", () => ({
  StudentLayout: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("@franja/ui/components/dialog", () => ({
  Dialog: ({
    children,
    open,
  }: {
    children: React.ReactNode;
    open?: boolean;
  }) => (open ? <h2 data-slot="dialog-root">{children}</h2> : null),
  DialogContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DialogTitle: ({ children }: { children: React.ReactNode }) => (
    <h3>{children}</h3>
  ),
  DialogDescription: ({ children }: { children: React.ReactNode }) => (
    <p>{children}</p>
  ),
}));

const useMisCarrerasPageMock = vi.fn(() => baseVm());

vi.mock("../hooks/use-mis-carreras-page", () => ({
  MAX_STUDENT_CAREERS: 4,
  useMisCarrerasPage: () => useMisCarrerasPageMock(),
}));

describe("MisCarrerasPage — quitar carrera", () => {
  it("muestra estado vacío sin carreras con CTA a importar", () => {
    useMisCarrerasPageMock.mockReturnValue(
      baseVm({
        draft: [],
        serverCareers: [],
      }),
    );

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <MisCarrerasPage />
      </MemoryRouter>,
    );

    expect(html).toContain(IMPORTAR_PLAN_SIU_CTA);
    expect(html).toContain('href="/importar-siu"');
    expect(html).not.toContain("Tenés que conservar al menos una carrera.");
  });

  it("muestra el error por ítem cuando falla el PUT", () => {
    useMisCarrerasPageMock.mockReturnValue(
      baseVm({
        removeErrors: { economia: "No pudimos guardar" },
      }),
    );

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <MisCarrerasPage />
      </MemoryRouter>,
    );

    expect(html).toContain("No pudimos guardar");
  });

  it("muestra el texto del diálogo según si es la única carrera", () => {
    useMisCarrerasPageMock.mockReturnValue(
      baseVm({
        draft: [contador],
        serverCareers: [contador],
        careerToRemove: contador,
      }),
    );

    const html = renderToStaticMarkup(
      <MemoryRouter>
        <MisCarrerasPage />
      </MemoryRouter>,
    );

    expect(html).toContain(removeCareerDialogMessage(contador.nombre, true));
    expect(html).toContain("Quitar carrera");
  });
});
