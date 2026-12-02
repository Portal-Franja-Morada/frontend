import { getAdminAppUrl } from "../lib/site-urls";

export function AdminPortalGate() {
  const adminUrl = getAdminAppUrl();

  return (
    <div className="flex min-h-screen items-center justify-center bg-franja-surface px-5">
      <div className="w-full max-w-md rounded-xl border border-franja-border bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-franja-dark">
          Tu cuenta es de administración
        </h1>
        <p className="mt-3 text-sm text-franja-muted">
          Para usar el portal de estudiante primero tenés que estar verificado
          como alumno de la facultad. Mientras tanto, usá el panel de
          administración.
        </p>
        <a
          href={adminUrl}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-franja-morada px-6 text-sm font-bold text-white hover:bg-franja-morada/90"
        >
          Ir al panel de administración
        </a>
      </div>
    </div>
  );
}
