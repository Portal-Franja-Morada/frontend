import { cn } from "@franja/ui/lib/utils";
import { useLayoutEffect, useRef } from "react";
import { UPLOAD_TIMEOUT_MS } from "../../lib/academic-history-api";

export type SiuUploadStatus = "uploading" | "done" | "error";

const RADIUS = 32;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function PdfIcon({ className }: { className?: string }) {
  return (
    <svg
      width="40"
      height="48"
      viewBox="0 0 40 48"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M8 2h16l8 8v34a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M24 2v8h8" stroke="currentColor" strokeWidth="2" />
      <text
        x="20"
        y="34"
        textAnchor="middle"
        fill="currentColor"
        fontSize="11"
        fontWeight="700"
        fontFamily="Montserrat, sans-serif"
      >
        PDF
      </text>
    </svg>
  );
}

// Anillo de la subida. Avanza por eventos, no por bytes: la subida usa fetch y
// no informa progreso. Mientras la promesa está en vuelo corre una sola
// animación CSS larga (la del timeout de 30 s) con easing de salida: arranca
// rápido, se frena y termina en el 90 %, nunca más. Cuando el servidor responde
// bien se cierra al 100 %; si falla, se frena donde estaba y se pone rojo. No
// se toca el DOM por cuadro: solo se congela el valor actual al cambiar de fase.
function UploadRing({ status }: { status: SiuUploadStatus }) {
  const circleRef = useRef<SVGCircleElement>(null);

  useLayoutEffect(() => {
    const circle = circleRef.current;
    if (!circle || status === "uploading") return;

    // La clase de la animación sigue puesta hasta acá, así que se lee el valor
    // vivo. Se congela en él y se deja de animar.
    const current = getComputedStyle(circle).strokeDashoffset;
    circle.style.animation = "none";
    circle.style.strokeDashoffset = current;

    if (status === "done") {
      void circle.getBoundingClientRect();
      circle.style.transition =
        "stroke-dashoffset 250ms var(--ease-franja-out, ease-out)";
      circle.style.strokeDashoffset = "0";
    }
  }, [status]);

  return (
    <span className="relative flex size-[68px] shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 68 68"
        className="absolute inset-0 isolate -rotate-90"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="34"
          cy="34"
          r={RADIUS}
          stroke="currentColor"
          strokeWidth="2"
          className="text-franja-border"
        />
        <circle
          ref={circleRef}
          cx="34"
          cy="34"
          r={RADIUS}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className={cn(
            "siu-ring-flight",
            status === "error" ? "text-franja-error" : "text-franja-gold",
          )}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          style={
            {
              "--siu-ring-from": CIRCUMFERENCE,
              // El anillo termina en el 90 %: nunca llega al 100 solo.
              "--siu-ring-to": CIRCUMFERENCE * 0.1,
              "--siu-ring-ms": `${UPLOAD_TIMEOUT_MS}ms`,
            } as React.CSSProperties
          }
        />
      </svg>
      <span
        className={cn(
          "isolate relative text-franja-morada transition-opacity duration-150 ease-[var(--ease-franja-out)]",
          status === "done" && "opacity-0",
        )}
      >
        <PdfIcon />
      </span>
      <span
        className={cn(
          "isolate absolute inset-0 flex items-center justify-center text-franja-gold transition-opacity duration-150 ease-[var(--ease-franja-out)]",
          status === "done" ? "opacity-100" : "opacity-0",
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-8"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
    </span>
  );
}

const STATUS_LABEL: Record<SiuUploadStatus, string> = {
  uploading: "Procesando tu PDF…",
  done: "Listo",
  error: "Error de conexión",
};

export function SiuUploadCard({
  fileName,
  fileSizeLabel,
  status,
  onRetry,
}: {
  fileName: string;
  fileSizeLabel: string;
  status: SiuUploadStatus;
  onRetry: () => void;
}) {
  return (
    <div className="space-y-4 text-center lg:text-left">
      <div aria-live="polite" aria-atomic="true">
        <p
          key={status}
          className={cn(
            "siu-status-in isolate text-xs font-bold uppercase tracking-wide",
            status === "error" ? "text-franja-error" : "text-franja-morada",
          )}
        >
          {STATUS_LABEL[status]}
        </p>
      </div>
      {status === "uploading" ? (
        <p className="text-base text-franja-muted">
          Puede tardar unos segundos. No cierres esta pantalla.
        </p>
      ) : null}
      <div className="flex items-center justify-center gap-4 lg:justify-start">
        <UploadRing status={status} />
        <div className="min-w-0 text-left">
          <p className="truncate text-sm font-bold text-franja-dark">
            {fileName}
          </p>
          <p className="text-sm text-franja-muted">{fileSizeLabel}</p>
        </div>
      </div>
      {status === "error" ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada px-6 text-sm font-bold text-white sm:w-auto"
        >
          Reintentar
        </button>
      ) : null}
    </div>
  );
}
