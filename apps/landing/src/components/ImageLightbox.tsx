import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@franja/ui/components/dialog";
import { cn } from "@franja/ui/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import { OptimizedImage } from "./OptimizedImage";

type ImageLightboxProps = {
  images: string[];
  index: number;
  open: boolean;
  alt: string;
  onIndexChange: (index: number) => void;
  onOpenChange: (open: boolean) => void;
  // Elemento al que vuelve el foco al cerrar: la foto desde la que se abrió.
  finalFocus: React.RefObject<HTMLElement | null>;
};

const SWIPE_MIN_PX = 48;

const controlClass =
  "inline-flex size-11 items-center justify-center rounded-full bg-franja-gold text-franja-morada transition-[opacity,background-color] duration-[var(--motion-fast)] hover:bg-franja-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-franja-gold";

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

// Vista ampliada de la galería. Sobre `Dialog` de @franja/ui (Base UI): el
// atrapado de foco, Escape, clic afuera, el bloqueo de scroll (con la barra
// compensada) y la devolución del foco los resuelve el primitivo. Acá se suma
// la navegación entre fotos y el movimiento: apertura y cierre con `opacity` +
// `scale`; el cambio de foto, un deslizamiento corto (160 ms) con `opacity` y
// `transform`. Nunca se anima tamaño ni posición.
export function ImageLightbox({
  images,
  index,
  open,
  alt,
  onIndexChange,
  onOpenChange,
  finalFocus,
}: ImageLightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  // Dirección del último cambio; null = todavía no se navegó (la primera foto
  // entra solo con la apertura, sin deslizarse).
  const [slide, setSlide] = useState<1 | -1 | null>(null);

  const total = images.length;
  const hasPrev = index > 0;
  const hasNext = index < total - 1;

  const go = useCallback(
    (direction: 1 | -1) => {
      const next = index + direction;
      if (next < 0 || next >= total) return;
      setSlide(direction);
      onIndexChange(next);
    },
    [index, total, onIndexChange],
  );

  // Las flechas del teclado solo existen mientras el lightbox está abierto.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      }
    };
    // Captura: Base UI frena la propagación de teclas dentro del diálogo.
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, go]);

  const src = images[index];
  if (!src) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setSlide(null);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent
        layout="lightbox"
        initialFocus={closeRef}
        finalFocus={finalFocus}
        aria-modal="true"
        overlayClassName="isolate bg-[color-mix(in_oklab,var(--color-franja-morada)_50%,black)]/95! motion-reduce:duration-0!"
        className="isolate scale-100 data-[ending-style]:scale-[0.96] data-[starting-style]:scale-[0.96] motion-reduce:duration-0! motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100"
      >
        <DialogTitle className="sr-only">{`${alt} — imagen ${index + 1} de ${total}`}</DialogTitle>

        <button
          ref={closeRef}
          type="button"
          aria-label="Cerrar"
          onClick={() => onOpenChange(false)}
          className={cn(controlClass, "absolute -top-14 right-0")}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div
          className="relative touch-pan-y select-none"
          onPointerDown={(event) => {
            gesture.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={(event) => {
            const start = gesture.current;
            gesture.current = null;
            if (!start) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) < SWIPE_MIN_PX) return;
            if (Math.abs(dx) < Math.abs(dy) * 1.5) return;
            go(dx < 0 ? 1 : -1);
          }}
          onPointerCancel={() => {
            gesture.current = null;
          }}
        >
          <div
            key={index}
            className={cn("isolate", slide !== null && "lightbox-photo")}
            style={
              slide !== null
                ? ({ "--lb-dir": slide } as React.CSSProperties)
                : undefined
            }
          >
            <OptimizedImage
              src={src}
              alt={`${alt} — imagen ${index + 1}`}
              layout="detail"
              loading="eager"
              className="mx-auto block h-auto max-h-[80vh] w-auto max-w-full rounded-xl object-contain"
            />
          </div>

          {total > 1 ? (
            <>
              <button
                type="button"
                aria-label="Foto anterior"
                aria-disabled={!hasPrev}
                onClick={() => go(-1)}
                className={cn(
                  controlClass,
                  "absolute top-1/2 left-2 -translate-y-1/2",
                )}
              >
                <Chevron direction="left" />
              </button>
              <button
                type="button"
                aria-label="Siguiente foto"
                aria-disabled={!hasNext}
                onClick={() => go(1)}
                className={cn(
                  controlClass,
                  "absolute top-1/2 right-2 -translate-y-1/2",
                )}
              >
                <Chevron direction="right" />
              </button>
            </>
          ) : null}
        </div>

        {total > 1 ? (
          <p
            className="mt-3 text-center text-sm font-bold text-franja-gold"
            aria-live="polite"
          >
            {index + 1} / {total}
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
