import { describe, expect, it } from "vitest";
import { getEventErrors, getPostErrors } from "./form-validation";

const event = {
  titulo: "Charla",
  descripcion: "Texto",
  lugar: "Aula 1",
  fecha: "2026-12-10",
  horaInicio: "18:00",
  horaFin: "",
};

const ids = (errors: { id: string }[]) => errors.map((error) => error.id);

describe("getEventErrors", () => {
  it("no marca nada con el formulario completo", () => {
    expect(
      getEventErrors(event, { intent: "publish", hasImage: true }),
    ).toEqual([]);
  });

  it("respeta el orden de los campos en pantalla", () => {
    const empty = {
      titulo: " ",
      descripcion: "",
      lugar: "",
      fecha: "",
      horaInicio: "",
      horaFin: "",
    };
    expect(
      ids(getEventErrors(empty, { intent: "publish", hasImage: false })),
    ).toEqual([
      "event-title",
      "event-date",
      "event-time-start",
      "event-place",
      "event-image",
      "event-description",
    ]);
  });

  it("pide la imagen solo para publicar", () => {
    expect(getEventErrors(event, { intent: "draft", hasImage: false })).toEqual(
      [],
    );
    expect(
      ids(getEventErrors(event, { intent: "publish", hasImage: false })),
    ).toEqual(["event-image"]);
  });

  it("marca la hora de fin anterior a la de inicio", () => {
    expect(
      ids(
        getEventErrors(
          { ...event, horaFin: "17:00" },
          { intent: "draft", hasImage: false },
        ),
      ),
    ).toEqual(["event-time-end"]);
  });
});

describe("getPostErrors", () => {
  it("pide título y cuerpo, y la imagen solo para publicar", () => {
    const empty = { titulo: "", cuerpo: "  " };
    expect(
      ids(getPostErrors(empty, { intent: "draft", hasImage: false })),
    ).toEqual(["post-title", "post-body"]);
    expect(
      ids(getPostErrors(empty, { intent: "publish", hasImage: false })),
    ).toEqual(["post-title", "post-image", "post-body"]);
  });
});
