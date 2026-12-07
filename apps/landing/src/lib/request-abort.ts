export class RequestCancelledError extends Error {
  constructor() {
    super("Solicitud cancelada");
    this.name = "RequestCancelledError";
  }
}

export function isRequestCancelled(error: unknown): boolean {
  return error instanceof RequestCancelledError;
}

export function mergeAbortSignals(signals: AbortSignal[]): {
  signal: AbortSignal;
  cleanup: () => void;
} {
  if (typeof AbortSignal.any === "function") {
    return { signal: AbortSignal.any(signals), cleanup: () => undefined };
  }

  const controller = new AbortController();
  const onAbort = () => controller.abort();
  for (const source of signals) {
    if (source.aborted) {
      controller.abort();
      return { signal: controller.signal, cleanup: () => undefined };
    }
    source.addEventListener("abort", onAbort);
  }
  return {
    signal: controller.signal,
    cleanup: () => {
      for (const source of signals) {
        source.removeEventListener("abort", onAbort);
      }
    },
  };
}
