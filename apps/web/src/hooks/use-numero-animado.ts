import { useEffect, useRef, useState } from "react";
import { prefiereMovimientoReducido } from "../lib/motion";

const DURACION_MS = 500;

/**
 * Cuenta desde lo que se está viendo (0 al aparecer) hasta `valor`, y termina
 * exactamente en `valor`. Con movimiento reducido devuelve `valor` directo.
 */
export function useNumeroAnimado(valor: number): number {
  const [reducido] = useState(prefiereMovimientoReducido);
  const [visible, setVisible] = useState(reducido ? valor : 0);
  const visibleRef = useRef(visible);

  useEffect(() => {
    if (reducido) return;
    const desde = visibleRef.current;
    let inicio: number | null = null;
    let frame = requestAnimationFrame(function paso(ahora) {
      inicio ??= ahora;
      const t = Math.min(1, (ahora - inicio) / DURACION_MS);
      const siguiente =
        t === 1 ? valor : desde + (valor - desde) * (1 - (1 - t) ** 3);
      visibleRef.current = siguiente;
      setVisible(siguiente);
      if (t < 1) frame = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(frame);
  }, [valor, reducido]);

  return reducido ? valor : visible;
}
