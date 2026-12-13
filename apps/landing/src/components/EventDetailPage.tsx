import { EmptyState } from "@franja/ui/components/empty-state";
import { ErrorState } from "@franja/ui/components/error-state";
import type { EventDetailInitial } from "../lib/load-public-content";
import { ArticleSkeleton } from "./ContentSkeleton";
import { useRef, useState } from "react";
import { useArticleReveal } from "../hooks/use-article-reveal";
import { useEventDetail } from "../hooks/use-event-detail";
import { CalendarConfirmBanner } from "./CalendarConfirmBanner";
import { EventAgendaPanel } from "./EventAgendaPanel";
import { Footer } from "./Footer";
import { GoldCorner } from "./GoldCorner";
import { Header } from "./Header";
import { ContentGallery } from "./ContentGallery";
import { OptimizedImage } from "./OptimizedImage";
import { PostMarkdown } from "./PostMarkdown";
import { StateSwitch } from "./StateSwitch";
import { ReadingProgress } from "./ReadingProgress";

export function EventDetailPage({
  initial,
  currentPath,
}: {
  initial: EventDetailInitial;
  currentPath: string;
}) {
  const { event, dataState, retry } = useEventDetail(initial);
  const [showCalendarBanner, setShowCalendarBanner] = useState(false);
  const breadcrumbTitle = event?.title ?? null;
  const articleRef = useRef<HTMLElement>(null);
  const articleReady = dataState === "ok" && event !== null;
  useArticleReveal(articleRef, articleReady);

  return (
    <>
      <Header currentPath={currentPath} />
      <ReadingProgress targetRef={articleRef} enabled={articleReady} />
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
              <a
                href="/eventos"
                className="transition-opacity hover:opacity-80"
              >
                Eventos
              </a>
              {breadcrumbTitle ? (
                <>
                  <span aria-hidden="true"> / </span>
                  <span>{breadcrumbTitle}</span>
                </>
              ) : null}
            </nav>

            {event ? (
              <h1 className="article-title-in text-[26px] leading-[34px] font-bold text-white uppercase lg:text-[36px] lg:leading-[44px]">
                {event.title}
              </h1>
            ) : dataState === "cargando" ? (
              <div
                aria-hidden="true"
                className="h-[34px] w-2/3 rounded bg-white/20 lg:h-[44px]"
              />
            ) : null}

            <GoldCorner />
          </div>
        </div>

        <div className="px-5 py-6 lg:px-20 lg:py-16">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-10">
            <StateSwitch state={dataState} className="flex flex-col gap-10">
              {dataState === "cargando" ? (
                <ArticleSkeleton kind="event" />
              ) : null}
              {dataState === "vacio" ? (
                <EmptyState message="Este evento ya no está disponible." />
              ) : null}
              {dataState === "error" ? <ErrorState onRetry={retry} /> : null}

              {dataState === "ok" && event ? (
                <>
                  {showCalendarBanner ? <CalendarConfirmBanner /> : null}

                  <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
                    <article
                      ref={articleRef}
                      data-article-reveal=""
                      className="flex w-full flex-col gap-6 lg:max-w-[880px]"
                    >
                      <div>
                        <OptimizedImage
                          src={event.image}
                          alt={event.imageAlt}
                          layout="detail"
                          loading="eager"
                          className="aspect-[880/340] h-[220px] w-full rounded-xl object-cover lg:h-[340px]"
                        />
                      </div>

                      <PostMarkdown content={event.description} />

                      <ContentGallery
                        images={event.gallery}
                        alt={event.title}
                      />
                    </article>

                    <EventAgendaPanel
                      event={event}
                      onCalendarClick={() => setShowCalendarBanner(true)}
                    />
                  </div>

                  <a
                    href="/eventos"
                    className="text-sm font-bold text-franja-morada transition-opacity hover:opacity-80"
                  >
                    ← Volver a eventos
                  </a>
                </>
              ) : null}
            </StateSwitch>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
