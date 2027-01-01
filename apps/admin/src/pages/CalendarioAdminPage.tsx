import { EventCalendar } from "@franja/ui/components/event-calendar";
import { ErrorState } from "@franja/ui/components/error-state";
import { LoadingState } from "@franja/ui/components/loading-state";
import { Link } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import { useAdminCalendar } from "../hooks/use-admin-calendar";
import { newEventHref } from "../lib/admin-calendar";

export function CalendarioAdminPage() {
  const {
    year,
    month,
    events,
    selectedKey,
    dataState,
    selectDay,
    changeMonth,
    retry,
  } = useAdminCalendar();

  return (
    <AdminLayout>
      <main className="flex flex-1 flex-col gap-8 px-5 py-8 lg:px-10 lg:py-10">
        <nav aria-label="Recorrido" className="text-[13px] text-franja-muted">
          Administración / Calendario
        </nav>

        <div>
          <h1 className="text-[26px] font-bold text-franja-dark lg:text-[36px]">
            CALENDARIO
          </h1>
          <p className="mt-2 text-base text-franja-muted">
            Elegí un día para ver sus eventos o cargar uno nuevo.
          </p>
        </div>

        {dataState === "cargando" ? <LoadingState /> : null}
        {dataState === "error" ? <ErrorState onRetry={retry} /> : null}

        {dataState === "ok" ? (
          <EventCalendar
            year={year}
            month={month}
            events={events}
            selectedKey={selectedKey}
            onSelectDay={selectDay}
            onChangeMonth={changeMonth}
            dayAction={(key) => (
              <Link
                to={newEventHref(key)}
                className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada px-5 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                Nuevo evento en este día
              </Link>
            )}
          />
        ) : null}
      </main>
    </AdminLayout>
  );
}
