import { useCallback } from "react";

// Entrada escalonada de una grilla de tarjetas, una sola vez por carga.
//
// Sin JS, o con `prefers-reduced-motion: reduce`, no se marca nada y las
// tarjetas quedan visibles. Con JS la grilla se marca `data-reveal="pending"`
// (tarjetas ocultas) en el commit, antes del primer pintado, y pasa a "shown"
// cuando entra al viewport; el observer se desconecta ahí, así que volver a
// scrollear no repite nada. El CSS vive en `styles/landing.css`.
export function useRevealOnce<T extends HTMLElement>() {
  return useCallback((element: T | null) => {
    if (!element) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    element.dataset.reveal = "pending";
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        element.dataset.reveal = "shown";
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(element);
  }, []);
}
