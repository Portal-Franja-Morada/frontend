import { useLayoutEffect, useRef } from "react";
import { prefiereMovimientoReducido } from "../lib/motion";

const DURACION_MS = 180;

/**
 * Funde el elemento y lo sube 8 px cada vez que cambia `valor`, sin volver a
 * montarlo (así las transiciones de adentro parten de lo que ya se veía).
 * Si `valor` ya estaba al entrar a la pantalla, no anima: esa entrada la hace
 * `.page-in` y las dos se sumarían.
 */
export function useFundidoAlCambiar<T extends HTMLElement>(valor: unknown) {
  const ref = useRef<T>(null);
  const deEntrada = useRef<unknown>(valor);

  useLayoutEffect(() => {
    if (valor !== deEntrada.current) deEntrada.current = null;
    else if (valor != null) return;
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
