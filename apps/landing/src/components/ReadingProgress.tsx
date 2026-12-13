import { useEffect, useRef } from "react";

// Barra fina de progreso de lectura, fija arriba. Solo `transform: scaleX()` y
// `opacity`: nunca `width`, así que no fuerza layout ni mueve nada. Se mide una
// vez (y al cambiar el tamaño) y en cada scroll solo se lee `scrollY`.
// Al llegar al final queda llena y se va con un fundido; si se vuelve a subir,
// reaparece. Con movimiento reducido no se monta.
export function ReadingProgress({
  targetRef,
  enabled,
}: {
  targetRef: React.RefObject<HTMLElement | null>;
  enabled: boolean;
}) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    const target = targetRef.current;
    if (
      !enabled ||
      !bar ||
      !target ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let top = 0;
    let range = 0;
    let frame = 0;

    const measure = () => {
      top = target.getBoundingClientRect().top + window.scrollY;
      // Tramo a recorrer: desde que el artículo toca el borde superior hasta
      // que su final entra en pantalla.
      // Nunca más allá de lo que se puede scrollear, para que la barra siempre
      // llegue a llenarse aunque debajo del artículo haya poco contenido.
      range = Math.min(
        target.offsetHeight - window.innerHeight * 0.6,
        document.documentElement.scrollHeight - window.innerHeight - top,
      );
    };

    const update = () => {
      frame = 0;
      const progress =
        range > 0
          ? Math.min(1, Math.max(0, (window.scrollY - top) / range))
          : 0;
      bar.style.transform = `scaleX(${progress})`;
      bar.dataset.visible = progress > 0 && progress < 1 ? "true" : "false";
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    // Las imágenes y el markdown cambian la altura del artículo al cargar.
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(onResize);
    resizeObserver?.observe(target);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [enabled, targetRef]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]"
    >
      <div
        ref={barRef}
        data-visible="false"
        style={{ transform: "scaleX(0)" }}
        className="h-full origin-left bg-franja-gold opacity-0 transition-opacity duration-[var(--motion-slow)] ease-[var(--ease-franja-out)] data-[visible=true]:opacity-100 motion-reduce:hidden"
      />
    </div>
  );
}
