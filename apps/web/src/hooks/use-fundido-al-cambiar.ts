import { useLayoutEffect, useRef } from "react";
import { prefiereMovimientoReducido } from "../lib/motion";

const DURACION_MS = 180;

/**
 * Funde el elemento y lo sube 8 px cada vez que cambia `valor`, sin volver a
 * montarlo (así las transiciones de adentro parten de lo que ya se veía).
 */
export function useFundidoAlCambiar<T extends HTMLElement>(valor: unknown) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    if (!ref.current || prefiereMovimientoReducido()) return;
    const animacion = ref.current.animate(
      [
        { opacity: 0.4, transform: "translateY(8px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: DURACION_MS, easing: "ease-out" },
    );
    return () => animacion.cancel();
  }, [valor]);

  return ref;
}
