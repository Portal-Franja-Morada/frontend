import { describe, expect, it } from "vitest";
import {
  scrubSentryBreadcrumb,
  scrubSentryEvent,
  stripQueryString,
} from "./sentry";

describe("stripQueryString", () => {
  it("quita query y hash de la URL", () => {
    expect(stripQueryString("/admin/usuarios?q=30111222")).toBe(
      "/admin/usuarios",
    );
    expect(stripQueryString("https://app.example/perfil#tab")).toBe(
      "https://app.example/perfil",
    );
  });
});

describe("scrubSentryEvent", () => {
  it("saca query de request.url y keys sensibles", () => {
    const event = scrubSentryEvent(
      {
        type: undefined,
        request: {
          url: "https://admin.example/admin/usuarios?q=secret",
          headers: { authorization: "Bearer x", cookie: "sid=1" },
          cookies: { sid: "1" },
          data: { dni: "30111222", email: "a@b.com" },
          query_string: "q=secret",
        },
        user: { id: "user-1", email: "a@b.com" },
        extra: { legajo: "12345" },
      },
      {},
    );

    expect(event?.request?.url).toBe("https://admin.example/admin/usuarios");
    expect(event?.request?.headers).toEqual({});
    expect(event?.request?.cookies).toBeUndefined();
    expect(event?.request?.data).toBeUndefined();
    expect(event?.request?.query_string).toBeUndefined();
    expect(event?.user).toEqual({ id: "user-1" });
    expect(event?.extra).toEqual({});
  });
});

describe("scrubSentryBreadcrumb", () => {
  it("descarta console y limpia query en fetch", () => {
    expect(
      scrubSentryBreadcrumb({ category: "console", message: "debug" }, {}),
    ).toBeNull();

    const breadcrumb = scrubSentryBreadcrumb(
      {
        category: "fetch",
        data: { url: "/admin/usuarios?q=30111222&email=a@b.com" },
      },
      {},
    );

    expect(breadcrumb?.data?.url).toBe("/admin/usuarios");
  });
});
