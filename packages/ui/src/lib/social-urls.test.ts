import { describe, expect, it } from "vitest";
import { FRANJA_INSTAGRAM_URL } from "./social-urls";

describe("FRANJA_INSTAGRAM_URL", () => {
  it("apunta al Instagram oficial del centro de estudiantes", () => {
    expect(FRANJA_INSTAGRAM_URL).toBe(
      "https://www.instagram.com/franjamoradaecounne/",
    );
  });
});
