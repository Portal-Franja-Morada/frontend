import { cn } from "@franja/ui/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@franja/ui/components/dialog";
import { useEffect, useState } from "react";
import { ApiError } from "../lib/api";
import { submitFeedback, validateFeedbackMensaje } from "../lib/feedback-api";

type ReportProblemDialogProps = {
  open: boolean;
  pageUrl: string;
  onClose: () => void;
};

const MENSAJE_MAX = 2000;

const inputClassName =
  "mt-2 w-full rounded-lg border border-franja-border px-4 py-3 text-base text-franja-dark outline-none transition-colors focus:border-franja-morada disabled:opacity-50";

function formatSubmitError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429 || error.code === "RATE_LIMITED") {
      return "Enviaste muchos reportes en poco tiempo. Probá de nuevo más tarde.";
    }
    if (error.code === "VALIDATION_ERROR") {
      return error.message;
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "No pudimos enviar el reporte. Intentá de nuevo.";
}

export function ReportProblemDialog({
  open,
  pageUrl,
  onClose,
}: ReportProblemDialogProps) {
  const [mensaje, setMensaje] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }
    setMensaje("");
    setFieldError(null);
    setSubmitError(null);
    setSubmitting(false);
    setSuccess(false);
  }, [open]);

  const handleSubmit = async () => {
    const validation = validateFeedbackMensaje(mensaje);
    if (validation) {
      setFieldError(validation);
      setSubmitError(null);
      return;
    }

    setFieldError(null);
    setSubmitError(null);
    setSubmitting(true);

    try {
      await submitFeedback({
        app: "web",
        mensaje: mensaje.trim(),
        url: pageUrl,
      });
      setSuccess(true);
    } catch (error: unknown) {
      setSubmitError(formatSubmitError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      dismissOnOverlayClick={false}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !submitting) onClose();
      }}
    >
      <DialogContent>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-franja-morada">
              Ayuda
            </p>
            <DialogTitle
              id="report-problem-title"
              className="mt-2 text-xl font-bold text-franja-dark"
            >
              Reportar un problema
            </DialogTitle>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="text-lg font-bold text-franja-morada disabled:opacity-50"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        {success ? (
          <div className="mt-4 space-y-4">
            <p className="text-base text-franja-dark">
              Recibimos tu reporte. Gracias por avisarnos.
            </p>
            <button
              type="button"
              onClick={onClose}
              className={cn(
                "flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada text-sm font-bold text-white",
              )}
            >
              Cerrar
            </button>
          </div>
        ) : (
          <>
            <DialogDescription className="mt-3 text-sm text-franja-muted">
              Contanos qué viste. Vamos a registrar la página donde estás.
            </DialogDescription>
            <p className="mt-2 text-[13px] text-franja-muted">
              Página:{" "}
              <span className="font-bold text-franja-dark">{pageUrl}</span>
            </p>

            <label className="mt-4 block">
              <span className="text-sm font-bold text-franja-dark">
                ¿Qué pasó?
              </span>
              <textarea
                value={mensaje}
                onChange={(event) => {
                  setMensaje(event.target.value);
                  if (fieldError) {
                    setFieldError(null);
                  }
                }}
                disabled={submitting}
                rows={5}
                maxLength={MENSAJE_MAX}
                placeholder="Describí el error o lo que no funcionó…"
                className={cn(inputClassName, "resize-y min-h-[120px]")}
              />
              <span className="mt-1 block text-[13px] text-franja-muted">
                {mensaje.trim().length}/{MENSAJE_MAX}
              </span>
              {fieldError ? (
                <span className="mt-2 block text-sm font-bold text-franja-error">
                  {fieldError}
                </span>
              ) : null}
            </label>

            {submitError ? (
              <p className="mt-4 text-sm font-bold text-franja-error">
                {submitError}
              </p>
            ) : null}

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada text-sm font-bold text-white disabled:opacity-50"
              >
                {submitting ? "Enviando…" : "Enviar reporte"}
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex h-[50px] w-full items-center justify-center rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada disabled:opacity-50"
              >
                Cancelar
              </button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
