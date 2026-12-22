import { useEffect, useState } from "react";

/** `true` solo si `activo` se mantiene más de `ms`. */
export function useDemorado(activo: boolean, ms: number): boolean {
  const [cumplido, setCumplido] = useState(false);

  useEffect(() => {
    if (!activo) return;
    const id = window.setTimeout(() => setCumplido(true), ms);
    return () => {
      window.clearTimeout(id);
      setCumplido(false);
    };
  }, [activo, ms]);

  return activo && cumplido;
}
