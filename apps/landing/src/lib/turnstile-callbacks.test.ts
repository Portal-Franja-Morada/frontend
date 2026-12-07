import { describe, expect, it, vi } from "vitest";
import { createGuardedTurnstileHandlers } from "./turnstile-callbacks";

describe("createGuardedTurnstileHandlers", () => {
  it("ignora onError y onExpire tras desmontar", () => {
    let mounted = true;
    const onTokenChange = vi.fn();
    const resetWidget = vi.fn();
    const onWidgetError = vi.fn();

    const handlers = createGuardedTurnstileHandlers({
      isMounted: () => mounted,
      onTokenChange,
      resetWidget,
      onWidgetError,
    });

    mounted = false;
    handlers.onError();
    handlers.onExpire();

    expect(onTokenChange).not.toHaveBeenCalled();
    expect(resetWidget).not.toHaveBeenCalled();
    expect(onWidgetError).not.toHaveBeenCalled();
  });

  it("propaga onError y onExpire mientras sigue montado", () => {
    const onTokenChange = vi.fn();
    const resetWidget = vi.fn();
    const onWidgetError = vi.fn();

    const handlers = createGuardedTurnstileHandlers({
      isMounted: () => true,
      onTokenChange,
      resetWidget,
      onWidgetError,
    });

    handlers.onError();
    handlers.onExpire();

    expect(onTokenChange).toHaveBeenCalledTimes(2);
    expect(onTokenChange).toHaveBeenNthCalledWith(1, null);
    expect(onTokenChange).toHaveBeenNthCalledWith(2, null);
    expect(resetWidget).toHaveBeenCalledOnce();
    expect(onWidgetError).toHaveBeenCalledOnce();
  });

  it("sigue enviando onSuccess aunque el componente se desmonte", () => {
    let mounted = true;
    const onTokenChange = vi.fn();

    const handlers = createGuardedTurnstileHandlers({
      isMounted: () => mounted,
      onTokenChange,
      resetWidget: vi.fn(),
    });

    mounted = false;
    handlers.onSuccess("token");

    expect(onTokenChange).toHaveBeenCalledWith("token");
  });
});
