import { cn } from "@franja/ui/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

/** Tiempo que hay que mantener apretado para que se dispare la acción. */
export const HOLD_MS = 900;

/** Ventana en la que un click con `detail === 0` se considera venido del teclado o del puntero. */
const RECENT_INPUT_MS = 500;

type HoldToPublishButtonProps = {
  /** Se llama una sola vez, al completar el tiempo de sostén. */
  onComplete: () => void;
  disabled?: boolean;
  /** Etiqueta visible cuando está ocupado (p. ej. "Guardando…"). */
  busyLabel?: string;
  busy?: boolean;
  /** Id del texto de ayuda visible, para `aria-describedby`. */
  describedBy?: string;
  className?: string;
};

const LABEL = "Publicar novedad";

/**
 * Botón que hay que mantener apretado: un relleno avanza de izquierda a derecha
 * y al completarse dispara `onComplete`. Soltar antes cancela y el relleno
 * vuelve. Funciona con mouse, dedo y teclado (Espacio o Enter).
 *
 * Con `prefers-reduced-motion: reduce` no hay relleno: el estado "manteniendo"
 * se comunica con el cambio de texto. El nombre accesible es siempre
 * "Publicar novedad". Un click virtual (`detail === 0`, sin puntero ni teclado
 * justo antes) publica directo, para lectores de pantalla.
 */
export function HoldToPublishButton({
  onComplete,
  disabled = false,
  busy = false,
  busyLabel = "Guardando…",
  describedBy,
  className,
}: HoldToPublishButtonProps) {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);
  const activeRef = useRef(false);
  const lastInputAtRef = useRef(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    activeRef.current = false;
    clearTimer();
    setHolding(false);
  }, [clearTimer]);

  const start = useCallback(() => {
    if (activeRef.current) {
      return;
    }
    activeRef.current = true;
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      activeRef.current = false;
      setHolding(false);
      onCompleteRef.current();
    }, HOLD_MS);
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  useEffect(() => {
    if (disabled) {
      cancel();
    }
  }, [disabled, cancel]);

  const isActivationKey = (event: KeyboardEvent) =>
    event.key === " " || event.key === "Enter";

  const markInput = () => {
    lastInputAtRef.current = performance.now();
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    markInput();
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    start();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!isActivationKey(event)) {
      return;
    }
    markInput();
    // Evita el click nativo (Enter lo dispara al bajar, Espacio al soltar).
    event.preventDefault();
    if (!event.repeat) {
      start();
    }
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!isActivationKey(event)) {
      return;
    }
    markInput();
    event.preventDefault();
    cancel();
  };

  // Un click sin puntero ni teclado antes (lector de pantalla, click virtual)
  // no puede mantener apretado: publica directo. Si viene de Enter o Espacio,
  // o de un puntero, sigue exigiendo el sostén.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (
      event.detail === 0 &&
      !disabled &&
      performance.now() - lastInputAtRef.current > RECENT_INPUT_MS
    ) {
      onCompleteRef.current();
    }
  };

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={LABEL}
      aria-describedby={describedBy}
      data-holding={holding ? "true" : undefined}
      onPointerDown={handlePointerDown}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={cancel}
      onContextMenu={(event) => event.preventDefault()}
      onClick={handleClick}
      className={cn(
        "relative inline-flex h-12 touch-none [&>*]:pointer-events-none select-none items-center justify-center overflow-hidden rounded-lg bg-franja-morada px-5 text-sm font-bold text-white transition-colors hover:bg-franja-morada/90 disabled:opacity-50",
        className,
      )}
    >
      {/* Etiqueta y texto de "manteniendo" comparten celda: el botón no cambia
          de ancho al pasar de uno al otro. */}
      <span className="grid">
        <span
          className={cn(
            "col-start-1 row-start-1",
            holding && !busy && "motion-reduce:invisible",
          )}
        >
          {busy ? busyLabel : LABEL}
        </span>
        {holding && !busy ? (
          <span className="col-start-1 row-start-1 hidden motion-reduce:block">
            Manteniendo…
          </span>
        ) : null}
      </span>

      {/* Relleno (encima de la etiqueta): capa blanca con la etiqueta invertida, revelada de izquierda
          a derecha. Se oculta con prefers-reduced-motion. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white px-5 text-franja-morada motion-reduce:hidden"
        style={{
          clipPath: holding ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
          transition: holding
            ? `clip-path ${HOLD_MS}ms linear`
            : "clip-path var(--motion-base) var(--ease-franja-out)",
        }}
      >
        {busy ? busyLabel : LABEL}
      </span>
    </button>
  );
}
