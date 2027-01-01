import { describe, expect, it } from "vitest";
import {
  CUERPO_MAX,
  DESCRIPCION_MAX,
  LUGAR_MAX,
  TITULO_MAX,
} from "./content-limits";
import {
  getEventErrors,
  getPostErrors,
  getQuickEventErrors,
} from "./form-validation";

const event = {
  titulo: "Charla",
  descripcion: "Texto",
  lugar: "Aula 1",
  fecha: "2026-12-10",
  hasta: "",
  horaInicio: "18:00",
  horaFin: "",
  todoElDia: false,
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
      hasta: "",
      horaInicio: "",
      horaFin: "",
      todoElDia: false,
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

  it("acepta una hora de fin menor: el evento termina al día siguiente", () => {
    const options = { intent: "draft", hasImage: false } as const;
    expect(getEventErrors({ ...event, horaFin: "17:00" }, options)).toEqual([]);
    expect(
      getEventErrors(
        { ...event, horaInicio: "22:00", horaFin: "00:00" },
        options,
      ),
    ).toEqual([]);
  });

  it("marca la hora de fin igual a la de inicio", () => {
    expect(
      ids(
        getEventErrors(
          { ...event, horaFin: "18:00" },
          { intent: "draft", hasImage: false },
        ),
      ),
    ).toEqual(["event-time-end"]);
  });

  it("marca los textos que pasan el máximo del backend", () => {
    const options = { intent: "draft", hasImage: false } as const;
    const long = (max: number) => "a".repeat(max + 1);
    expect(
      ids(
        getEventErrors(
          {
            ...event,
            titulo: long(TITULO_MAX),
            lugar: long(LUGAR_MAX),
            descripcion: long(DESCRIPCION_MAX),
          },
          options,
        ),
      ),
    ).toEqual(["event-title", "event-place", "event-description"]);
    expect(
      getEventErrors(
        {
          ...event,
          titulo: "a".repeat(TITULO_MAX),
          lugar: "a".repeat(LUGAR_MAX),
          descripcion: "a".repeat(DESCRIPCION_MAX),
        },
        options,
      ),
    ).toEqual([]);
  });
});

describe("getEventErrors con todo el día", () => {
  const allDay = {
    ...event,
    todoElDia: true,
    horaInicio: "",
    horaFin: "",
    lugar: "",
    descripcion: "",
  };
  const options = { intent: "draft", hasImage: false } as const;

  it("no pide horas, lugar ni descripción", () => {
    expect(getEventErrors(allDay, options)).toEqual([]);
  });

  it("pide la imagen solo para publicar, igual que con horas", () => {
    expect(
      ids(getEventErrors(allDay, { intent: "publish", hasImage: false })),
    ).toEqual(["event-image"]);
  });

  it("acepta un Hasta vacío, igual a la fecha o posterior", () => {
    expect(getEventErrors({ ...allDay, hasta: "2026-12-10" }, options)).toEqual(
      [],
    );
    expect(getEventErrors({ ...allDay, hasta: "2026-12-24" }, options)).toEqual(
      [],
    );
  });

  it("marca un Hasta anterior a la fecha de inicio", () => {
    expect(
      ids(getEventErrors({ ...allDay, hasta: "2026-12-09" }, options)),
    ).toEqual(["event-until"]);
  });

  it("sigue marcando los textos que pasan el máximo", () => {
    const long = (max: number) => "a".repeat(max + 1);
    expect(
      ids(
        getEventErrors(
          {
            ...allDay,
            lugar: long(LUGAR_MAX),
            descripcion: long(DESCRIPCION_MAX),
          },
          options,
        ),
      ),
    ).toEqual(["event-place", "event-description"]);
  });
});

describe("getQuickEventErrors", () => {
  const quick = {
    titulo: "Feriado",
    fecha: "2026-12-10",
    hasta: "",
    horaInicio: "",
    horaFin: "",
    todoElDia: true,
  };

  it("con todo el día no pide horas, lugar ni descripción", () => {
    expect(getQuickEventErrors(quick)).toEqual([]);
  });

  it("pide título y fecha", () => {
    expect(
      ids(getQuickEventErrors({ ...quick, titulo: " ", fecha: "" })),
    ).toEqual(["event-title", "event-date"]);
  });

  it("con horas pide hora de inicio y rechaza fin igual a inicio", () => {
    const conHoras = {
      ...quick,
      todoElDia: false,
      horaInicio: "18:00",
      horaFin: "",
    };
    expect(getQuickEventErrors(conHoras)).toEqual([]);
    expect(ids(getQuickEventErrors({ ...conHoras, horaInicio: "" }))).toEqual([
      "event-time-start",
    ]);
    expect(ids(getQuickEventErrors({ ...conHoras, horaFin: "18:00" }))).toEqual(
      ["event-time-end"],
    );
  });

  it("marca un Hasta anterior a la fecha", () => {
    expect(ids(getQuickEventErrors({ ...quick, hasta: "2026-12-09" }))).toEqual(
      ["event-until"],
    );
  });
});

describe("getPostErrors", () => {
  it("marca el título y el cuerpo que pasan el máximo del backend", () => {
    const options = { intent: "draft", hasImage: false } as const;
    expect(
      ids(
        getPostErrors(
          {
            titulo: "a".repeat(TITULO_MAX + 1),
            cuerpo: "a".repeat(CUERPO_MAX + 1),
          },
          options,
        ),
      ),
    ).toEqual(["post-title", "post-body"]);
    expect(
      getPostErrors(
        { titulo: "a".repeat(TITULO_MAX), cuerpo: "a".repeat(CUERPO_MAX) },
        options,
      ),
    ).toEqual([]);
  });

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
