import { afterEach, describe, expect, it, vi } from "vitest";
import { loadHome, loadNewsList, loadPostDetail } from "./load-public-content";

const post = {
  slug: "asamblea",
  titulo: "Asamblea de centro",
  resumen: "El jueves en el aula magna.",
  imagenUrl: "https://cdn.example/foto.jpg",
  galeria: [],
  publicadoAt: "2026-03-12T15:00:00.000Z",
  cuerpo: "Texto de la nota.",
};

describe("contenido público en el servidor", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("la home devuelve las cards y no queda en cargando", async () => {
    vi.stubEnv("PUBLIC_API_URL", "http://api.test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          novedades: [post],
          eventos: [
            {
              slug: "charla",
              titulo: "Charla de bienvenida",
              descripcion: "En el hall.",
              lugar: "Hall",
              inicio: "2026-04-02T18:00:00.000Z",
              fin: null,
              imagenUrl: null,
              galeria: [],
              publicadoAt: "2026-03-01T12:00:00.000Z",
            },
          ],
        }),
      ),
    );

    const home = await loadHome("");

    expect(home.newsState).toBe("ok");
    expect(home.eventsState).toBe("ok");
    expect(home.news.map((item) => item.title)).toEqual(["Asamblea de centro"]);
    expect(home.events.map((item) => item.title)).toEqual([
      "Charla de bienvenida",
    ]);
  });

  it("el listado de novedades pagina con links reales y no usa cargando", async () => {
    vi.stubEnv("PUBLIC_API_URL", "http://api.test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          items: [post],
          page: 1,
          total: 1,
        }),
      ),
    );

    const list = await loadNewsList("?page=1");

    expect(list.dataState).toBe("ok");
    expect(list.news[0]?.href).toBe("/novedades/asamblea");
    expect(list.redirectTo).toBeUndefined();
  });

  it("una página fuera de rango redirige al final del listado", async () => {
    vi.stubEnv("PUBLIC_API_URL", "http://api.test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          items: [],
          page: 9,
          total: 1,
        }),
      ),
    );

    const list = await loadNewsList("?page=9");

    expect(list.redirectTo).toBe("/novedades");
  });

  it("el detalle trae el título de la nota", async () => {
    vi.stubEnv("PUBLIC_API_URL", "http://api.test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json(post)),
    );

    const detail = await loadPostDetail("asamblea", "");

    expect(detail.dataState).toBe("ok");
    expect(detail.post?.title).toBe("Asamblea de centro");
    expect(detail.documentTitle).toContain("Asamblea de centro");
  });
});
