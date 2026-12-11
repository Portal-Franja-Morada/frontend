import { useEffect, type RefObject } from "react";

/**
 * Los toasts son fijos abajo y pueden tapar los botones de la pantalla. Cuando
 * aparece uno, desplaza la página lo mínimo para dejar el bloque por encima
 * (el margen lo da `scroll-mb-*` en el elemento). Si ya está libre, no mueve nada.
 */
export function useScrollClearOfToast(
  ref: RefObject<HTMLElement | null>,
  toast: unknown,
) {
  useEffect(() => {
    if (!toast) {
      return;
    }
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    ref.current?.scrollIntoView({
      block: "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [ref, toast]);
}
