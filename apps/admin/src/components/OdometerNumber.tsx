import { useEffect, useState } from "react";

/** Duración del rodado de los dígitos. */
const ROLL_MS = 600;

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type OdometerNumberProps = {
  value: number;
};

/**
 * Número con efecto de odómetro: al montar, cada dígito rueda de 0 al valor
 * final en ~600 ms. Con `prefers-reduced-motion: reduce` aparece directo en el
 * valor final. Los dígitos son decorativos; el valor lo lee un texto oculto.
 */
export function OdometerNumber({ value }: OdometerNumberProps) {
  const [reduced] = useState(prefersReducedMotion);
  const [ready, setReady] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      return;
    }
    const frame = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, [reduced]);

  const digits = String(Math.max(0, Math.trunc(value)))
    .split("")
    .map(Number);

  return (
    <span className="inline-flex tabular-nums leading-none">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex h-[1em] overflow-hidden">
        {digits.map((digit, index) => (
          <span
            key={index}
            className="flex flex-col"
            style={{
              transform: `translateY(-${ready ? digit : 0}em)`,
              transition: reduced
                ? "none"
                : `transform ${ROLL_MS}ms var(--ease-franja-out)`,
            }}
          >
            {DIGITS.map((d) => (
              <span key={d} className="block h-[1em] leading-none">
                {d}
              </span>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
