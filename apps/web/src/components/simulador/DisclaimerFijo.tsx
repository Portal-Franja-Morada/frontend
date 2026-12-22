import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Barra fija abajo, siempre visible mientras hay un texto para mostrar.
 * Reserva su alto como padding del body para no tapar el pie de la página.
 * `texto` es el `disclaimer` del backend, tal cual llega.
 * Va en el body: dentro de la página, el `transform` de `.page-in` la
 * descolocaría mientras dura la entrada.
 */
export function DisclaimerFijo({ texto }: { texto: string | null }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    const aplicar = () => {
      document.body.style.paddingBottom = `${el.offsetHeight}px`;
    };
    aplicar();
    const observer = new ResizeObserver(aplicar);
    observer.observe(el);
    return () => {
      observer.disconnect();
      document.body.style.paddingBottom = "";
    };
  }, [texto]);

  if (!texto) {
    return null;
  }
  return createPortal(
    <aside
      ref={ref}
      aria-label="Aviso legal"
      className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t-[3px] border-franja-gold bg-white px-5 py-4 shadow-[0_-4px_16px_rgba(40,35,42,0.12)] lg:px-10"
    >
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-franja-gold text-sm leading-5 font-bold text-white"
      >
        !
      </span>
      <p className="min-w-0 flex-1 text-[13px] leading-5 font-semibold text-franja-dark">
        {texto}
      </p>
    </aside>,
    document.body,
  );
}
