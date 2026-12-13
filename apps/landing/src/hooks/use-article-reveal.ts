import { useEffect } from "react";

// Entrada escalonada de los bloques de un artículo, una sola vez por bloque.
//
// Lo que ya está en pantalla al montar entra con la animación CSS de
// `styles/landing.css` (sin JS, desde el HTML del servidor). Acá solo se
// tratan los bloques que están por debajo del primer viewport: se ocultan
// (`data-block="pending"`, fuera de pantalla, así que no hay parpadeo) y pasan a
// "shown" al entrar. El observer los suelta después, y subir no repite nada.
// Con `prefers-reduced-motion: reduce` no se marca nada: todo se ve completo.
//
// Los hijos de un contenedor `data-md` (el markdown) cuentan como bloques
// propios: títulos, párrafos, listas.
export function useArticleReveal(
  containerRef: React.RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const container = containerRef.current;
    if (
      !enabled ||
      !container ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const blocks: HTMLElement[] = [];
    for (const child of Array.from(container.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (child.hasAttribute("data-md")) {
        blocks.push(
          ...Array.from(child.children).filter(
            (item): item is HTMLElement => item instanceof HTMLElement,
          ),
        );
      } else {
        blocks.push(child);
      }
    }

    const below = blocks.filter(
      (block) => block.getBoundingClientRect().top >= window.innerHeight,
    );
    if (below.length === 0) return;

    for (const block of below) block.dataset.block = "pending";

    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        entering.forEach((entry, index) => {
          const block = entry.target as HTMLElement;
          block.style.setProperty(
            "--reveal-delay",
            `${Math.min(index, 4) * 60}ms`,
          );
          block.dataset.block = "shown";
          observer.unobserve(block);
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -8% 0px" },
    );
    for (const block of below) observer.observe(block);

    return () => {
      observer.disconnect();
      // Si el efecto se re-ejecuta, lo que quedó oculto no puede quedarse así.
      for (const block of below) {
        if (block.dataset.block === "pending") delete block.dataset.block;
      }
    };
  }, [containerRef, enabled]);
}
