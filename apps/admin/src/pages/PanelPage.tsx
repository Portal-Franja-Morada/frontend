import { Link } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import { OdometerNumber } from "../components/OdometerNumber";
import { useAuth } from "../hooks/use-auth";
import { usePanelCounts } from "../hooks/use-panel-counts";
import type { PanelCount } from "../hooks/use-panel-counts";
import { adminDisplayName } from "../lib/user-display";

const cardClassName =
  "flex flex-col rounded-[10px] border border-franja-border bg-white p-4 transition-colors hover:border-franja-morada";

const primaryLinkClassName =
  "inline-flex h-12 items-center justify-center rounded-lg bg-franja-morada px-5 text-sm font-bold text-white transition-colors hover:bg-franja-morada/90";

const secondaryLinkClassName =
  "inline-flex h-12 items-center justify-center rounded-lg border border-franja-border bg-white px-5 text-sm font-bold text-franja-morada transition-colors hover:bg-franja-surface";

export function PanelPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.rol === "SUPER_ADMIN";
  const counts = usePanelCounts({ includeReportes: isSuperAdmin });

  return (
    <AdminLayout>
      <main className="flex flex-1 flex-col gap-6 px-5 py-8 lg:px-10 lg:py-10">
        <nav aria-label="Recorrido" className="text-[13px] text-franja-muted">
          Administración / Panel de gestión
        </nav>
        <h1 className="text-[26px] font-bold text-franja-dark lg:text-[36px]">
          Panel de gestión
        </h1>
        <p className="text-base text-franja-muted">
          Sesión de administración
          {user ? ` · ${adminDisplayName(user)}` : ""}.
        </p>

        <section
          aria-label="Contadores de gestión"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <CounterCard
            to="/novedades?estado=borrador"
            label="Novedades en borrador"
            count={counts.borradores}
          />
          {/* La API de eventos no filtra por fecha: sin número hasta que lo haga. */}
          <CounterCard to="/eventos" label="Eventos próximos" count={null} />
          <CounterCard
            to="/pendientes"
            label="Verificaciones pendientes"
            count={counts.pendientes}
          />
          {isSuperAdmin ? (
            <CounterCard
              to="/reportes?estado=nuevo"
              label="Reportes nuevos"
              count={counts.reportes}
            />
          ) : null}
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/novedades/nueva" className={primaryLinkClassName}>
            Crear novedad
          </Link>
          <Link to="/eventos/nuevo" className={secondaryLinkClassName}>
            Crear evento
          </Link>
        </div>
      </main>
    </AdminLayout>
  );
}

type CounterCardProps = {
  to: string;
  label: string;
  /** `null`: la tarjeta no tiene número (no hay cómo obtenerlo). */
  count: PanelCount | null;
};

function CounterCard({ to, label, count }: CounterCardProps) {
  return (
    <Link to={to} className={cardClassName}>
      <div className="min-h-[26px] text-[26px] font-bold leading-none text-franja-dark">
        {count === null ? (
          <span aria-hidden="true">—</span>
        ) : count.loading ? (
          <span
            role="status"
            aria-label="Cargando"
            className="block h-[26px] w-12 rounded-[5px] bg-franja-border motion-safe:animate-pulse"
          />
        ) : count.error || count.value === undefined ? (
          <span className="text-sm font-normal text-franja-error">
            No pudimos cargarlo
          </span>
        ) : (
          <OdometerNumber value={count.value} />
        )}
      </div>
      <p className="mt-2 text-[13px] text-franja-muted">{label}</p>
      <p className="mt-3 text-sm font-bold text-franja-morada">Ver listado →</p>
    </Link>
  );
}
