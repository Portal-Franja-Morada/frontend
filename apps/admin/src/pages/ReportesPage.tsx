import { EmptyState } from "@franja/ui/components/empty-state";
import { ErrorState } from "@franja/ui/components/error-state";
import { LoadingState } from "@franja/ui/components/loading-state";
import { cn } from "@franja/ui/lib/utils";
import { AdminLayout } from "../components/AdminLayout";
import { AdminPostsPagination } from "../components/AdminPostsPagination";
import { ReporteEstadoBadge } from "../components/ReporteEstadoBadge";
import { useAdminReportesPage } from "../hooks/use-admin-reportes-page";
import { formatAdminListDate } from "../lib/dates";
import type { FeedbackApp, ReporteAdmin } from "../types/reportes";

const thClass =
  "px-3 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-franja-muted";

const selectClassName =
  "h-14 w-full rounded-lg border border-franja-border bg-white px-4 text-base text-franja-dark outline-none transition-colors focus:border-franja-morada lg:max-w-xs";

const actionClass =
  "text-sm font-bold text-franja-morada disabled:cursor-not-allowed disabled:opacity-40";

const appLabels: Record<FeedbackApp, string> = {
  web: "Portal estudiante",
  admin: "Panel admin",
};

function truncate(text: string, max = 80): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) {
    return trimmed;
  }
  return `${trimmed.slice(0, max - 1)}…`;
}

export function ReportesPage() {
  const vm = useAdminReportesPage();

  return (
    <AdminLayout>
      <main className="flex flex-1 flex-col gap-8 px-5 py-8 lg:px-10 lg:py-10">
        <nav aria-label="Recorrido" className="text-[13px] text-franja-muted">
          Administración / Reportes
        </nav>

        <div>
          <h1 className="text-[26px] font-bold text-franja-dark lg:text-[36px]">
            REPORTES
          </h1>
          <p className="mt-2 text-base text-franja-muted">
            Problemas que reportaron estudiantes y administradoras.
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <label className="sr-only" htmlFor="reportes-estado-filter">
            Filtrar por estado
          </label>
          <select
            id="reportes-estado-filter"
            value={vm.selectValue}
            onChange={(event) =>
              vm.setEstadoFilter(
                event.target.value as "" | "nuevo" | "resuelto",
              )
            }
            className={selectClassName}
          >
            <option value="">Todos los estados</option>
            <option value="nuevo">Nuevos</option>
            <option value="resuelto">Resueltos</option>
          </select>
        </div>

        {vm.actionError ? (
          <ActionErrorBanner
            message={vm.actionError}
            onDismiss={vm.dismissActionError}
          />
        ) : null}

        {vm.dataState === "cargando" ? <LoadingState /> : null}
        {vm.dataState === "error" ? <ErrorState onRetry={vm.retry} /> : null}
        {vm.dataState === "vacio" ? (
          <EmptyState
            title="No hay reportes"
            message="Cuando alguien reporte un problema, va a aparecer acá."
          />
        ) : null}

        {vm.dataState === "ok" ? (
          <>
            <div className="overflow-x-auto rounded-xl border border-franja-border bg-white">
              <table className="min-w-full text-sm">
                <thead className="border-b border-franja-border bg-franja-surface">
                  <tr>
                    <th className={thClass}>Fecha</th>
                    <th className={thClass}>App</th>
                    <th className={thClass}>Mensaje</th>
                    <th className={thClass}>Página</th>
                    <th className={thClass}>Estado</th>
                    <th className={thClass}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {vm.reportes.map((reporte) => (
                    <ReporteRow
                      key={reporte.id}
                      reporte={reporte}
                      busy={vm.resolvingId === reporte.id}
                      onResolve={() => void vm.markResolved(reporte.id)}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <AdminPostsPagination
              page={vm.page}
              pages={vm.pages}
              from={vm.from}
              to={vm.to}
              total={vm.total}
              entityLabel="reportes"
              onPageChange={vm.goToPage}
            />
          </>
        ) : null}
      </main>
    </AdminLayout>
  );
}

function ReporteRow({
  reporte,
  busy,
  onResolve,
}: {
  reporte: ReporteAdmin;
  busy: boolean;
  onResolve: () => void;
}) {
  return (
    <tr className="border-b border-franja-border last:border-0">
      <td className="px-3 py-4 align-top text-franja-muted">
        <p>{formatAdminListDate(reporte.createdAt)}</p>
        {reporte.resolvedAt ? (
          <p className="mt-1 text-[12px]">
            Resuelto {formatAdminListDate(reporte.resolvedAt)}
          </p>
        ) : null}
      </td>
      <td className="px-3 py-4 align-top text-franja-dark">
        {appLabels[reporte.app]}
      </td>
      <td className="px-3 py-4 align-top text-franja-dark">
        <span title={reporte.mensaje}>{truncate(reporte.mensaje, 120)}</span>
        {reporte.userId ? (
          <p className="mt-1 font-mono text-[11px] text-franja-muted">
            {reporte.userId}
          </p>
        ) : null}
      </td>
      <td className="px-3 py-4 align-top text-franja-dark">
        <span className="break-all">{reporte.pageUrl}</span>
      </td>
      <td className="px-3 py-4 align-top">
        <ReporteEstadoBadge estado={reporte.estado} />
      </td>
      <td className="px-3 py-4 align-top">
        {reporte.estado === "nuevo" ? (
          <button
            type="button"
            disabled={busy}
            onClick={onResolve}
            className={actionClass}
          >
            {busy ? "Guardando…" : "Marcar resuelto"}
          </button>
        ) : (
          <span className="text-[13px] text-franja-muted">—</span>
        )}
      </td>
    </tr>
  );
}

function ActionErrorBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-franja-border bg-white p-4",
      )}
      role="alert"
    >
      <p className="text-sm font-bold text-franja-error">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="mt-3 text-sm font-bold text-franja-morada"
      >
        Cerrar
      </button>
    </div>
  );
}
