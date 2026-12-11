import { describe, expect, it } from "vitest";
import { counterIdFor, showsCounter, TITULO_MAX } from "./content-limits";

describe("showsCounter", () => {
  it("aparece desde el 90 % del máximo", () => {
    expect(showsCounter(0, TITULO_MAX)).toBe(false);
    expect(showsCounter(143, TITULO_MAX)).toBe(false);
    expect(showsCounter(144, TITULO_MAX)).toBe(true);
    expect(showsCounter(TITULO_MAX + 1, TITULO_MAX)).toBe(true);
  });
});

describe("counterIdFor", () => {
  it("da el id solo cuando el contador está visible", () => {
    expect(counterIdFor("event-title-count", 10, TITULO_MAX)).toBeUndefined();
    expect(counterIdFor("event-title-count", 150, TITULO_MAX)).toBe(
      "event-title-count",
    );
  });
});
