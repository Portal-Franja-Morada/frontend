import { afterEach, describe, expect, it, vi } from "vitest";
import { FETCH_TIMEOUT_MS } from "./constants";
import {
  apiFetch,
  isNetworkError,
  isRequestCancelled,
  RequestCancelledError,
} from "./api";

function abortingFetch() {
  return vi.fn((_input: unknown, init?: RequestInit) => {
    return new Promise<Response>((_resolve, reject) => {
      const signal = init?.signal;
      if (!signal) {
        reject(new Error("falta signal"));
        return;
      }
      if (signal.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }
      signal.addEventListener("abort", () => {
        reject(new DOMException("Aborted", "AbortError"));
      });
    });
  });
}

describe("apiFetch abort y timeout", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("una cancelación del caller no es un error de red", async () => {
    vi.stubEnv("VITE_API_URL", "http://api.test");
    vi.stubGlobal("fetch", abortingFetch());
    const controller = new AbortController();

    const pending = apiFetch("/admin/posts", { signal: controller.signal });
    controller.abort();

    const error = await pending.then(
      () => {
        throw new Error("no debía resolver");
      },
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(RequestCancelledError);
    expect(isRequestCancelled(error)).toBe(true);
    expect(isNetworkError(error)).toBe(false);
  });

  it("el timeout sigue siendo un error de red", async () => {
    vi.stubEnv("VITE_API_URL", "http://api.test");
    vi.useFakeTimers();
    vi.stubGlobal("fetch", abortingFetch());

    const pending = apiFetch("/admin/posts");
    const settled = pending.then(
      () => {
        throw new Error("no debía resolver");
      },
      (caught: unknown) => caught,
    );

    await vi.advanceTimersByTimeAsync(FETCH_TIMEOUT_MS);
    const error = await settled;

    expect(error).toBeInstanceOf(DOMException);
    expect((error as DOMException).name).toBe("AbortError");
    expect(isNetworkError(error)).toBe(true);
    expect(isRequestCancelled(error)).toBe(false);
  });

  it("cancela igual si AbortSignal.any no existe", async () => {
    vi.stubEnv("VITE_API_URL", "http://api.test");
    vi.stubGlobal("fetch", abortingFetch());
    const original = AbortSignal.any;
    Object.defineProperty(AbortSignal, "any", {
      configurable: true,
      value: undefined,
    });

    try {
      const controller = new AbortController();
      const pending = apiFetch("/admin/posts", { signal: controller.signal });
      controller.abort();
      const error = await pending.then(
        () => {
          throw new Error("no debía resolver");
        },
        (caught: unknown) => caught,
      );
      expect(error).toBeInstanceOf(RequestCancelledError);
      expect(isNetworkError(error)).toBe(false);
    } finally {
      Object.defineProperty(AbortSignal, "any", {
        configurable: true,
        value: original,
      });
    }
  });

  it("resuelve cuando el servidor responde", async () => {
    vi.stubEnv("VITE_API_URL", "http://api.test");
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await apiFetch("/auth/me");

    expect(response.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://api.test/auth/me",
      expect.objectContaining({ credentials: "include" }),
    );
  });
});
