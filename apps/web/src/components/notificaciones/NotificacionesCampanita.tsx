import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@franja/ui/components/dropdown-menu";
import { cn } from "@franja/ui/lib/utils";
import { useEffect, useState } from "react";
import { useNotificacionesCampanita } from "../../hooks/use-notificaciones-campanita";
import { getLandingSiteUrl } from "../../lib/constants";
import {
  formatNotificacionBadge,
  formatNotificacionRelativeTime,
  notificacionCampanitaAriaLabel,
  notificacionDestinoUrl,
  notificacionTipoEtiqueta,
} from "../../lib/notificaciones-logic";
import type { NotificacionItem } from "../../types/notificaciones";

function BellIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

type NotificacionesCampanitaProps = {
  enabled: boolean;
};

export function NotificacionesCampanita({
  enabled,
}: NotificacionesCampanitaProps) {
  const vm = useNotificacionesCampanita(enabled);
  const [now, setNow] = useState(() => new Date());
  const landingBase = getLandingSiteUrl();
  const badge = formatNotificacionBadge(vm.noLeidas);

  useEffect(() => {
    if (!vm.open) return;
    setNow(new Date());
  }, [vm.open, vm.items]);

  if (!enabled || vm.hidden) {
    return null;
  }

  return (
    <DropdownMenu open={vm.open} onOpenChange={vm.handleOpenChange}>
      <DropdownMenuTrigger
        className={cn(
          "relative inline-flex size-10 items-center justify-center rounded-lg text-franja-dark",
          "hover:bg-franja-surface hover:text-franja-morada",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-franja-morada",
        )}
        aria-label={notificacionCampanitaAriaLabel(vm.noLeidas)}
      >
        <BellIcon />
        {badge ? (
          <span
            className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-franja-morada px-1 text-[10px] font-bold text-white"
            aria-hidden
          >
            {badge}
          </span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className={cn(
          "w-[min(100vw-2rem,20rem)] p-0 motion-reduce:duration-0!",
          "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95",
          "data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
        )}
      >
        <div className="border-b border-franja-border px-3 py-2">
          <p className="text-sm font-bold text-franja-dark">Notificaciones</p>
        </div>
        <NotificacionesPanel
          phase={vm.listPhase}
          items={vm.items}
          highlightIds={vm.highlightIds}
          now={now}
          landingBase={landingBase}
          nextCursor={vm.nextCursor}
          loadingMore={vm.loadingMore}
          onLoadMore={() => void vm.loadMore()}
          onNavigate={() => vm.handleOpenChange(false)}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type PanelProps = {
  phase: ReturnType<typeof useNotificacionesCampanita>["listPhase"];
  items: NotificacionItem[];
  highlightIds: Set<string>;
  now: Date;
  landingBase: string;
  nextCursor: string | null;
  loadingMore: boolean;
  onLoadMore: () => void;
  onNavigate: () => void;
};

function NotificacionesPanel({
  phase,
  items,
  highlightIds,
  now,
  landingBase,
  nextCursor,
  loadingMore,
  onLoadMore,
  onNavigate,
}: PanelProps) {
  if (phase === "loading") {
    return (
      <p className="px-3 py-6 text-center text-sm text-franja-muted">
        Cargando…
      </p>
    );
  }

  if (phase === "error") {
    return (
      <p className="px-3 py-6 text-center text-sm text-franja-muted">
        No pudimos cargar las notificaciones.
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <p className="px-3 py-6 text-center text-sm text-franja-muted">
        No tenés notificaciones nuevas
      </p>
    );
  }

  return (
    <div className="max-h-80 overflow-y-auto">
      <ul className="divide-y divide-franja-border">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={notificacionDestinoUrl(item.href, landingBase)}
              className={cn(
                "block px-3 py-3 text-left transition-colors hover:bg-franja-surface",
                highlightIds.has(item.id) && "bg-franja-morada/5",
              )}
              onClick={onNavigate}
            >
              <div className="flex items-start gap-2">
                <TipoBadge tipo={item.tipo} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-franja-dark">
                    {item.titulo}
                  </p>
                  <p className="mt-0.5 text-xs text-franja-muted">
                    {formatNotificacionRelativeTime(item.publicadaEn, now)}
                  </p>
                </div>
              </div>
            </a>
          </li>
        ))}
      </ul>
      {nextCursor ? (
        <div className="border-t border-franja-border p-2">
          <button
            type="button"
            className="w-full rounded-md py-2 text-sm font-semibold text-franja-morada hover:bg-franja-surface disabled:opacity-50"
            onClick={onLoadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "Cargando…" : "Ver más"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function TipoBadge({ tipo }: { tipo: NotificacionItem["tipo"] }) {
  return (
    <span
      className={cn(
        "mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        tipo === "novedad"
          ? "bg-franja-morada/10 text-franja-morada"
          : "bg-franja-gold/20 text-franja-dark",
      )}
    >
      {notificacionTipoEtiqueta(tipo)}
    </span>
  );
}
