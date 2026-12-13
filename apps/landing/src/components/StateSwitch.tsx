import { cn } from "@franja/ui/lib/utils";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

// Duración del fundido: igual a `--motion-base` (styles/landing.css).
const FADE_MS = 200;

// Cambio entre estados (cargando, vacío, error, contenido) sin mover nada.
//
// El estado nuevo se monta en el flujo normal y entra con un fundido de
// `opacity`; el anterior queda un instante encima, fuera del flujo
// (`absolute`, recortado a la caja del nuevo) y se va con el mismo fundido. Así
// el fundido no cambia ninguna medida: la altura de la página es la del estado
// nuevo desde el primer cuadro. Nunca se anima `height`.
//
// La primera vez no anima (el HTML del servidor ya trae el estado). Con
// `prefers-reduced-motion: reduce` el estado aparece directo. Cada capa lleva
// `isolation: isolate` para no repetir layout al terminar la animación.
export function StateSwitch({
  state,
  className,
  children,
}: {
  state: string;
  className?: string;
  children: ReactNode;
}) {
  const committed = useRef({ state, node: children });
  const [leaving, setLeaving] = useState<ReactNode>(null);
  const [animate, setAnimate] = useState(false);

  useLayoutEffect(() => {
    const previous = committed.current;
    if (previous.state === state) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setAnimate(true);
    setLeaving(previous.node);
    const timer = window.setTimeout(() => setLeaving(null), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  // Declarado después: corre tras el efecto de arriba en el mismo commit.
  useLayoutEffect(() => {
    committed.current = { state, node: children };
  });

  return (
    <div className="relative">
      <div
        key={state}
        className={cn("isolate", animate && "state-enter", className)}
      >
        {children}
      </div>
      {leaving ? (
        <div
          aria-hidden="true"
          inert
          className={cn(
            "state-leave pointer-events-none absolute inset-0 isolate overflow-hidden",
            className,
          )}
        >
          {leaving}
        </div>
      ) : null}
    </div>
  );
}
