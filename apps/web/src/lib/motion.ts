/** Para las animaciones hechas con JS; las de CSS ya las apaga globals.css. */
export function prefiereMovimientoReducido(): boolean {
  return (
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
