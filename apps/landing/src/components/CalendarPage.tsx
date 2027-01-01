import { EventCalendar } from "@franja/ui/components/event-calendar";
import { ErrorState } from "@franja/ui/components/error-state";
import { useCalendarPage } from "../hooks/use-calendar-page";
import type { CalendarInitial } from "../lib/load-public-content";
import { ListSkeleton } from "./ContentSkeleton";
import { Footer } from "./Footer";
import { GoldCorner } from "./GoldCorner";
import { Header } from "./Header";
import { StateSwitch } from "./StateSwitch";

export function CalendarPage({ initial }: { initial: CalendarInitial }) {
  const {
    year,
    month,
    events,
    selectedKey,
    dataState,
    selectDay,
    changeMonth,
    retry,
  } = useCalendarPage(initial);

  return (
    <>
      <Header currentPath="/calendario" />
      <main>
        <div className="bg-franja-morada px-5 py-6 lg:px-20 lg:py-16">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
            <nav
              aria-label="Recorrido"
              className="text-[13px] font-normal text-white"
            >
              <a href="/" className="transition-opacity hover:opacity-80">
                Inicio
              </a>
              <span aria-hidden="true"> / </span>
              <span>Calendario</span>
            </nav>

            <h1 className="text-[26px] leading-[34px] font-bold text-white lg:text-[36px] lg:leading-[44px]">
              CALENDARIO
            </h1>

            <GoldCorner />
          </div>
        </div>

        <div className="px-5 py-6 lg:px-20 lg:py-16">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
            <p className="text-base font-normal text-franja-muted">
              Elegí un día para ver todo lo que pasa en Económicas.
            </p>

            <StateSwitch state={dataState} className="flex flex-col gap-6">
              {dataState === "cargando" ? <ListSkeleton kind="events" /> : null}
              {dataState === "error" ? <ErrorState onRetry={retry} /> : null}

              {dataState === "ok" ? (
                <EventCalendar
                  year={year}
                  month={month}
                  events={events}
                  selectedKey={selectedKey}
                  onSelectDay={selectDay}
                  onChangeMonth={changeMonth}
                />
              ) : null}
            </StateSwitch>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
