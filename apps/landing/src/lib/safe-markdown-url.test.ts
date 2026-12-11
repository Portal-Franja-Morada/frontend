import { describe, expect, it } from "vitest";
import { safeMarkdownUrl } from "./safe-markdown-url";

describe("safeMarkdownUrl", () => {
  it("permite http, https y mailto", () => {
    expect(safeMarkdownUrl("https://example.com/x")).toBe(
      "https://example.com/x",
    );
    expect(safeMarkdownUrl("http://example.com")).toBe("http://example.com");
    expect(safeMarkdownUrl("mailto:alumno@uni.edu")).toBe(
      "mailto:alumno@uni.edu",
    );
  });

  it("permite rutas relativas / y fragmentos #", () => {
    expect(safeMarkdownUrl("/novedades")).toBe("/novedades");
    expect(safeMarkdownUrl("#seccion")).toBe("#seccion");
  });

  it("bloquea esquemas peligrosos y protocol-relative", () => {
    expect(safeMarkdownUrl("javascript:alert(1)")).toBe("");
    expect(safeMarkdownUrl("data:text/html,x")).toBe("");
    expect(safeMarkdownUrl("vbscript:msgbox")).toBe("");
    expect(safeMarkdownUrl("//evil.com")).toBe("");
  });
});
