import { useEffect } from "react";

const UNSAVED_IMAGE_MESSAGE =
  "Tenés imágenes elegidas sin guardar. Si salís ahora se perderán.";

/** Pide confirmación del navegador al cerrar o recargar la pestaña. */
export function useBeforeUnloadGuard(active: boolean) {
  useEffect(() => {
    if (!active) {
      return;
    }
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [active]);
}

export function useUnsavedImageGuard(active: boolean) {
  useBeforeUnloadGuard(active);

  return {
    confirmLeave: () => window.confirm(UNSAVED_IMAGE_MESSAGE),
  };
}
