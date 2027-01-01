import { describe, expect, it } from "vitest";
import { buildAdminEventsPath } from "./events-api";

describe("buildAdminEventsPath", () => {
  it("lista sin rango como antes (sin desde/hasta ni solapa)", () => {
    const path = buildAdminEventsPath({
      page: 2,
      estado: "borrador",
      q: "charla",
    });

    expect(path).toBe("/admin/events?page=2&limit=5&estado=borrador&q=charla");
  });

  it("pide el rango del calendario con solapa para traer marcas que arrancan antes", () => {
    const path = buildAdminEventsPath({
      page: 1,
      desde: "2027-02-01T00:00:00-03:00",
      hasta: "2027-03-01T00:00:00-03:00",
      solapa: true,
    });

    const params = new URLSearchParams(path.split("?")[1]);

    expect(params.get("desde")).toBe("2027-02-01T00:00:00-03:00");
    expect(params.get("hasta")).toBe("2027-03-01T00:00:00-03:00");
    expect(params.get("solapa")).toBe("true");
  });
});
