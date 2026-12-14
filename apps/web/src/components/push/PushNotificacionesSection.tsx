import { cn } from "@franja/ui/lib/utils";
import { usePushNotificaciones } from "../../hooks/use-push-notificaciones";
import type { PushUiPhase } from "../../lib/push-logic";

type PushNotificacionesSectionProps = {
  enabled: boolean;
};

export function PushNotificacionesSection({
  enabled,
}: PushNotificacionesSectionProps) {
  const { phase, actionError, enable, disable } =
    usePushNotificaciones(enabled);

  if (phase === "hidden") {
    return null;
  }

  return (
    <section
      className="rounded-2xl bg-white p-6 shadow-sm lg:p-8"
      aria-labelledby="push-notificaciones-title"
    >
      <p
        id="push-notificaciones-title"
        className="text-xs font-bold uppercase tracking-wide text-franja-morada"
      >
        Avisos del navegador
      </p>

      {phase === "ios_install_hint" ? <IosInstallHint /> : null}
      {phase === "loading" ? <PushLoading /> : null}
      {phase === "blocked" ? <PushBlocked /> : null}
      {phase === "disabled" ? (
        <PushToggle
          description="Recibí avisos en este dispositivo cuando publiquemos novedades o eventos."
          buttonLabel="Activar avisos"
          onClick={() => void enable()}
        />
      ) : null}
      {phase === "enabled" ? (
        <PushToggle
          description="Los avisos del navegador están activos en este dispositivo."
          buttonLabel="Desactivar avisos"
          onClick={() => void disable()}
        />
      ) : null}

      {actionError ? (
        <p className="mt-3 text-sm text-franja-error" role="alert">
          {actionError}
        </p>
      ) : null}
    </section>
  );
}

function IosInstallHint() {
  return (
    <p className="mt-3 text-sm text-franja-muted">
      Para recibir avisos en iPhone, tocá Compartir y elegí &ldquo;Agregar a
      inicio&rdquo;, y abrí el portal desde ese ícono.
    </p>
  );
}

function PushLoading() {
  return (
    <p className="mt-3 text-sm text-franja-muted" aria-live="polite">
      Cargando opciones de avisos…
    </p>
  );
}

function PushBlocked() {
  return (
    <p className="mt-3 text-sm text-franja-muted">
      Las bloqueaste en el navegador; podés habilitarlas desde la configuración
      del sitio.
    </p>
  );
}

function PushToggle({
  description,
  buttonLabel,
  onClick,
}: {
  description: string;
  buttonLabel: string;
  onClick: () => void;
}) {
  return (
    <div className="mt-3">
      <p className="text-sm text-franja-muted">{description}</p>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "mt-4 flex h-12 w-full items-center justify-center rounded-lg border border-franja-border bg-white px-5 text-sm font-bold text-franja-morada",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-franja-morada",
          "sm:w-auto",
        )}
        aria-label={buttonLabel}
      >
        {buttonLabel}
      </button>
    </div>
  );
}

export type { PushUiPhase };
