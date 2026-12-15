import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fieldErrorProps,
  focusField,
  hasFieldError,
  type FieldError,
} from "./field-errors";

const errors: FieldError[] = [
  { id: "email", label: "email", message: "Revisá el email." },
  { id: "clave", label: "contraseña", message: "Mínimo 8 caracteres." },
];

describe("hasFieldError", () => {
  it("detecta el campo con error", () => {
    expect(hasFieldError(errors, "clave")).toBe(true);
    expect(hasFieldError(errors, "otro")).toBe(false);
  });
});

describe("fieldErrorProps", () => {
  it("campo inválido: aria-invalid y el mensaje primero, el resto después", () => {
    expect(fieldErrorProps(errors, "clave", "clave-hint")).toEqual({
      "aria-invalid": true,
      "aria-describedby": "clave-error clave-hint",
    });
  });

  it("campo válido: sin aria-describedby salvo el descriptor propio", () => {
    expect(fieldErrorProps(errors, "otro")).toEqual({
      "aria-invalid": false,
      "aria-describedby": undefined,
    });
    expect(fieldErrorProps(errors, "otro", "otro-hint")).toEqual({
      "aria-invalid": false,
      "aria-describedby": "otro-hint",
    });
  });
});

describe("focusField", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubDom(reduceMotion: boolean, withBlock: boolean) {
    const block = { scrollIntoView: vi.fn() };
    const control = {
      closest: vi.fn(() => (withBlock ? block : null)),
      scrollIntoView: vi.fn(),
      focus: vi.fn(),
    };
    vi.stubGlobal("document", {
      getElementById: vi.fn((id: string) => (id === "clave" ? control : null)),
    });
    vi.stubGlobal("window", {
      matchMedia: vi.fn(() => ({ matches: reduceMotion })),
    });
    return { block, control };
  }

  it("trae a la vista el bloque data-field y enfoca el control sin scroll propio", () => {
    const { block, control } = stubDom(false, true);
    focusField("clave");
    expect(block.scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "center",
    });
    expect(control.focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("sin bloque, hace scroll al control; con movimiento reducido, sin animación", () => {
    const { control } = stubDom(true, false);
    focusField("clave");
    expect(control.scrollIntoView).toHaveBeenCalledWith({
      behavior: "auto",
      block: "center",
    });
  });

  it("si el control no existe, no hace nada", () => {
    const { control } = stubDom(false, false);
    focusField("no-existe");
    expect(control.focus).not.toHaveBeenCalled();
  });
});
