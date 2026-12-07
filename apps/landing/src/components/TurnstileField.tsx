import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useEffect, useId, useRef } from "react";
import { createGuardedTurnstileHandlers } from "../lib/turnstile-callbacks";
import {
  TURNSTILE_MISSING_SITE_KEY,
  TURNSTILE_SITE_KEY,
  TURNSTILE_VERIFICATION_ERROR,
} from "../lib/turnstile-constants";

type TurnstileFieldProps = {
  token: string | null;
  onTokenChange: (token: string | null) => void;
  resetKey: number;
  disabled?: boolean;
  error?: string | null;
  onWidgetError?: () => void;
};

export function TurnstileField({
  token,
  onTokenChange,
  resetKey,
  disabled = false,
  error = null,
  onWidgetError,
}: TurnstileFieldProps) {
  const labelId = useId();
  const widgetRef = useRef<TurnstileInstance>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handlers = createGuardedTurnstileHandlers({
    isMounted: () => mountedRef.current,
    onTokenChange,
    resetWidget: () => widgetRef.current?.reset(),
    onWidgetError,
  });

  if (!TURNSTILE_SITE_KEY) {
    return (
      <p className="text-sm text-franja-error" role="alert">
        {TURNSTILE_MISSING_SITE_KEY}
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <p id={labelId} className="text-sm font-bold text-franja-dark">
        Verificación de seguridad
      </p>
      <div
        className="flex min-h-16 w-full max-w-full justify-center overflow-hidden rounded-lg border border-franja-border bg-white px-2 py-3"
        aria-labelledby={labelId}
        aria-describedby={error ? `${labelId}-error` : undefined}
        aria-disabled={disabled}
      >
        <Turnstile
          key={resetKey}
          ref={widgetRef}
          siteKey={TURNSTILE_SITE_KEY}
          options={{ theme: "light", size: "flexible" }}
          onSuccess={handlers.onSuccess}
          onExpire={handlers.onExpire}
          onError={handlers.onError}
        />
      </div>
      {error ? (
        <p
          id={`${labelId}-error`}
          className="text-sm text-franja-error"
          role="alert"
        >
          {error}
        </p>
      ) : !token ? (
        <p className="text-[13px] text-franja-muted">
          Completá la verificación para continuar.
        </p>
      ) : null}
    </div>
  );
}

export { TURNSTILE_VERIFICATION_ERROR };
