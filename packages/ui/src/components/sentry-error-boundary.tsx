import * as Sentry from "@sentry/react";
import type { ReactNode } from "react";
import { Button } from "./button";

type SentryErrorBoundaryProps = {
  children: ReactNode;
  homeHref: string;
};

function AppCrashFallback({ homeHref }: { homeHref: string }) {
  return (
    <div
      role="alert"
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-franja-surface px-6 py-12 text-center"
    >
      <h1 className="text-xl font-bold text-franja-morada">Algo salió mal</h1>
      <p className="max-w-md text-sm text-franja-muted">
        Ocurrió un error inesperado. Podés recargar la página o volver al
        inicio.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={() => window.location.reload()}>
          Recargar
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            window.location.href = homeHref;
          }}
        >
          Volver al inicio
        </Button>
      </div>
    </div>
  );
}

export function SentryErrorBoundary({
  children,
  homeHref,
}: SentryErrorBoundaryProps) {
  return (
    <Sentry.ErrorBoundary fallback={<AppCrashFallback homeHref={homeHref} />}>
      {children}
    </Sentry.ErrorBoundary>
  );
}
