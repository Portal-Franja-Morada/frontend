import { X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../lib/utils";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

/** Largo máximo del mensaje: es el de `CreateFeedbackBodySchema` del backend. */
export const FEEDBACK_MENSAJE_MAX = 2000;

const MENSAJE_RED =
  "No pudimos conectarnos. Revisá tu conexión y probá de nuevo.";
const MENSAJE_LIMITE =
  "Enviaste muchos reportes en poco tiempo. Probá de nuevo más tarde.";
const MENSAJE_GENERICO = "No pudimos enviar el reporte. Intentá de nuevo.";

export function validateFeedbackMensaje(mensaje: string): string | null {
  const trimmed = mensaje.trim();
  if (!trimmed) {
    return "Contanos qué pasó.";
  }
  if (trimmed.length > FEEDBACK_MENSAJE_MAX) {
    return `El mensaje no puede superar ${FEEDBACK_MENSAJE_MAX} caracteres.`;
  }
  return null;
}

function isNetworkLike(error: unknown): boolean {
  if (error instanceof Error && error.name === "RequestCancelledError") {
    return false;
  }
  if (typeof DOMException !== "undefined" && error instanceof DOMException) {
    return error.name === "AbortError";
  }
  return error instanceof TypeError;
}

/**
 * Texto para un error al enviar. Sirve para el `ApiError` de cualquiera de las
 * dos apps (se lee por forma: `status`, `code` y `message`).
 */
export function feedbackErrorMessage(error: unknown): string {
  if (isNetworkLike(error)) {
    return MENSAJE_RED;
  }
  if (error && typeof error === "object") {
    const { status, code, message } = error as {
      status?: unknown;
      code?: unknown;
      message?: unknown;
    };
    if (status === 429 || code === "RATE_LIMITED") {
      return MENSAJE_LIMITE;
    }
    if (
      typeof status === "number" &&
      typeof message === "string" &&
      message.trim()
    ) {
      return message;
    }
  }
  return MENSAJE_GENERICO;
}

type ReportProblemProps = {
  /** Ruta actual. La arma cada app (este paquete no depende del router). */
  pageUrl: string;
  /** Nombre legible de la página, si existe. */
  pageLabel?: string;
  /** Envía el reporte; cada app arma su body (`app: "web" | "admin"`). */
  onSubmit: (mensaje: string) => Promise<void>;
  /** Traduce un error de envío a texto; por defecto `feedbackErrorMessage`. */
  formatError?: (error: unknown) => string;
  triggerLabel?: string;
  /** Color y foco del link: depende del pie donde se monta. */
  triggerClassName?: string;
};

export function ReportProblem({
  pageUrl,
  pageLabel,
  onSubmit,
  formatError = feedbackErrorMessage,
  triggerLabel = "Reportar un problema",
  triggerClassName,
}: ReportProblemProps) {
  const [open, setOpen] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const baseId = useId();
  const ayudaId = `${baseId}-ayuda`;
  const contadorId = `${baseId}-contador`;
  const errorId = `${baseId}-error`;

  // Al enviarse, el textarea desaparece: el foco pasa a "Cerrar".
  useEffect(() => {
    if (enviado) {
      cerrarRef.current?.focus();
    }
  }, [enviado]);

  const handleOpenChange = (next: boolean) => {
    if (!next && enviando) {
      return;
    }
    if (next) {
      setMensaje("");
      setFieldError(null);
      setSubmitError(null);
      setEnviando(false);
      setEnviado(false);
    }
    setOpen(next);
  };

  const enviar = async () => {
    const validation = validateFeedbackMensaje(mensaje);
    if (validation) {
      setFieldError(validation);
      setSubmitError(null);
      textareaRef.current?.focus();
      return;
    }
    setFieldError(null);
    setSubmitError(null);
    setEnviando(true);
    try {
      await onSubmit(mensaje.trim());
      setEnviado(true);
    } catch (error: unknown) {
      setSubmitError(formatError(error));
    } finally {
      setEnviando(false);
    }
  };

  const describedBy =
    [ayudaId, contadorId, fieldError ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        className={cn(
          "inline-flex min-h-11 items-center text-[13px] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2",
          triggerClassName,
        )}
      >
        {triggerLabel}
      </DialogTrigger>
      <DialogContent initialFocus={textareaRef}>
        <div className="flex items-start justify-between gap-4">
          <DialogTitle className="text-xl font-bold text-franja-dark">
            Reportar un problema
          </DialogTitle>
          <DialogClose
            disabled={enviando}
            aria-label="Cerrar"
            className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-franja-morada focus-visible:outline-2 focus-visible:outline-franja-morada disabled:opacity-50"
          >
            <X aria-hidden="true" className="size-5" />
          </DialogClose>
        </div>

        <div role="status" aria-live="polite">
          {enviado ? (
            <div className="mt-4 space-y-4">
              <div className="space-y-1">
                <p className="text-base font-bold text-franja-dark">
                  Listo, lo recibimos
                </p>
                <DialogDescription className="text-sm text-franja-muted">
                  Le llega al centro de estudiantes, que lo revisa.
                </DialogDescription>
              </div>
              <DialogClose
                ref={cerrarRef}
                className="flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-franja-morada"
              >
                Cerrar
              </DialogClose>
            </div>
          ) : null}
        </div>

        {enviado ? null : (
          <form
            noValidate
            aria-busy={enviando}
            onSubmit={(event) => {
              event.preventDefault();
              void enviar();
            }}
          >
            <DialogDescription
              id={ayudaId}
              className="mt-3 text-sm text-franja-muted"
            >
              Contanos qué estabas haciendo, qué esperabas que pasara y qué
              pasó. No incluyas contraseñas, DNI, legajo ni datos de otras
              personas.
            </DialogDescription>
            <p className="mt-2 text-[13px] text-franja-muted">
              Página:{" "}
              {pageLabel ? (
                <>
                  <span className="font-bold text-franja-dark">
                    {pageLabel}
                  </span>{" "}
                  ·{" "}
                </>
              ) : null}
              <span className="font-bold text-franja-dark">{pageUrl}</span>
            </p>

            <label
              htmlFor={`${baseId}-mensaje`}
              className="mt-4 block text-sm font-bold text-franja-dark"
            >
              ¿Qué pasó?
            </label>
            <textarea
              id={`${baseId}-mensaje`}
              ref={textareaRef}
              value={mensaje}
              onChange={(event) => {
                setMensaje(event.target.value);
                if (fieldError) {
                  setFieldError(null);
                }
              }}
              disabled={enviando}
              rows={5}
              maxLength={FEEDBACK_MENSAJE_MAX}
              aria-invalid={fieldError ? true : undefined}
              aria-describedby={describedBy}
              className="mt-2 min-h-[120px] w-full resize-y rounded-lg border border-franja-border px-4 py-3 text-base text-franja-dark outline-none transition-colors focus:border-franja-morada focus-visible:outline-2 focus-visible:outline-franja-morada disabled:opacity-50"
            />
            <p
              id={contadorId}
              className="mt-1 text-right text-[13px] text-franja-muted"
            >
              {mensaje.length}/{FEEDBACK_MENSAJE_MAX}
            </p>
            {fieldError ? (
              <p
                id={errorId}
                className="mt-2 text-sm font-bold text-franja-error"
              >
                {fieldError}
              </p>
            ) : null}

            {submitError ? (
              <p
                role="alert"
                className="mt-4 text-sm font-bold text-franja-error"
              >
                {submitError}
              </p>
            ) : null}

            <div className="mt-6 space-y-3">
              <button
                type="submit"
                disabled={enviando}
                className="flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-franja-morada disabled:opacity-50"
              >
                {enviando
                  ? "Enviando…"
                  : submitError
                    ? "Reintentar"
                    : "Enviar reporte"}
              </button>
              <DialogClose
                disabled={enviando}
                className="flex h-12 w-full items-center justify-center rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada focus-visible:outline-2 focus-visible:outline-franja-morada disabled:opacity-50"
              >
                Cancelar
              </DialogClose>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
