import { useEffect, useState } from "react";

/** El valor que se veía antes del actual, durante `ms` desde que cambió. */
export function useVistaAnterior<T>(valor: T, ms: number): T | undefined {
  const [vista, setVista] = useState<{ actual: T; anterior?: T }>({
    actual: valor,
  });
  if (vista.actual !== valor) {
    setVista({ actual: valor, anterior: vista.actual });
  }

  useEffect(() => {
    if (vista.anterior === undefined) return;
    const id = window.setTimeout(
      () => setVista((v) => ({ actual: v.actual })),
      ms,
    );
    return () => window.clearTimeout(id);
  }, [vista, ms]);

  return vista.anterior;
}
