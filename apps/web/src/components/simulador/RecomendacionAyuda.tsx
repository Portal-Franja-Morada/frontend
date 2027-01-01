import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@franja/ui/components/dialog";
import type { SimuladorRecomendacion } from "../../types/simulador";

type Tipo = SimuladorRecomendacion["tipo"];

export const AYUDA_RECOMENDACION_TRIGGER = "¿Cómo se lee esta recomendación?";

/**
 * Explicación de la recomendación que devuelve el backend. El backend elige
 * UNA sola recomendación (la primera regla que se cumple con el historial) y
 * manda `titulo` y `motivo`; acá se explica qué significa cada tipo y qué
 * situaciones lo disparan, para que el alumno pueda leer la respuesta.
 */
export const AYUDA_RECOMENDACIONES: Record<
  Tipo,
  { etiqueta: string; significado: string; motivos: string[] }
> = {
  cambiar: {
    etiqueta: "EVALUÁ EL CAMBIO",
    significado:
      "El simulador te sugiere mirar el plan nuevo: con tu historial conviene evaluar el cambio.",
    motivos: [
      "Todavía no tenés materias aprobadas ni regularizadas en tu plan actual.",
      "El año que evaluaste ya está fuera de la ventana de dictado del plan anterior, que termina en 2030.",
      "Hay materias obligatorias que te faltan y que ya no se dictan en tu plan en ese año.",
      "Con tu avance, el plan nuevo te ofrece materias que podés cursar en esa fecha.",
    ],
  },
  esperar: {
    etiqueta: "AVANZÁ Y VOLVÉ A COMPARAR",
    significado:
      "Por ahora te conviene seguir en tu plan actual y volver a simular más adelante.",
    motivos: [
      "En esa etapa del cambio de plan no hay materias nuevas habilitadas para vos.",
      "Todavía podés cursar materias de tu plan actual que suman equivalencia completa al plan nuevo.",
    ],
  },
  terminar: {
    etiqueta: "TERMINÁ EN TU PLAN",
    significado: "Te conviene recibirte con el plan que ya tenés.",
    motivos: [
      "Ya cubriste todas las materias obligatorias de tu plan actual.",
      "Te quedan finales pendientes de materias que ya regularizaste.",
      "Te quedan 3 o menos obligatorias por cursar y todavía se dictan en tu plan actual.",
    ],
  },
};

/** Cuerpo de la ayuda, sin el diálogo, para poder renderizarlo y testearlo aparte. */
export function AyudaRecomendacionesContenido() {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[13px] leading-5 text-franja-muted">
        El simulador elige una sola recomendación: la primera regla que se
        cumple según tu historia académica. Estos son los tres tipos posibles y
        qué los dispara.
      </p>
      <ul className="flex flex-col gap-3">
        {(Object.keys(AYUDA_RECOMENDACIONES) as Tipo[]).map((tipo) => {
          const item = AYUDA_RECOMENDACIONES[tipo];
          return (
            <li
              key={tipo}
              className="flex flex-col gap-2 rounded-[10px] border border-franja-border bg-white p-4"
            >
              <p className="text-xs leading-[18px] font-bold text-franja-morada">
                {item.etiqueta}
              </p>
              <p className="text-sm leading-5 font-bold text-franja-dark">
                {item.significado}
              </p>
              <ul className="flex list-disc flex-col gap-1 pl-5 text-[13px] leading-5 text-franja-muted">
                {item.motivos.map((motivo) => (
                  <li key={motivo}>{motivo}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function RecomendacionAyudaDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent>
        <div className="flex items-start justify-between gap-4">
          <DialogTitle className="text-xl font-bold text-franja-dark">
            Cómo se lee la recomendación
          </DialogTitle>
          <button
            type="button"
            onClick={onClose}
            className="text-lg font-bold text-franja-morada"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
        <DialogDescription className="sr-only">
          Tipos de recomendación del simulador y qué situación dispara cada uno.
        </DialogDescription>
        <div className="mt-4">
          <AyudaRecomendacionesContenido />
        </div>
      </DialogContent>
    </Dialog>
  );
}
