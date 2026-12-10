import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@franja/ui/components/dialog";
import { cn } from "@franja/ui/lib/utils";
import { useFocusFieldError } from "../hooks/use-focus-field-error";
import type { FieldError as FieldErrorData } from "../lib/form-validation";
import {
  FieldError,
  fieldErrorClassName,
  fieldErrorProps,
  hasFieldError,
} from "./FieldError";

type EditarLinkApuntesDialogProps = {
  open: boolean;
  codigo: string;
  nombre: string;
  link: string;
  tieneApuntes: boolean;
  error: string | null;
  fieldError: FieldErrorData | null;
  submitting: boolean;
  onLinkChange: (value: string) => void;
  onSave: () => void;
  onRemove: () => void;
  onCancel: () => void;
};

export function EditarLinkApuntesDialog({
  open,
  codigo,
  nombre,
  link,
  tieneApuntes,
  error,
  fieldError,
  submitting,
  onLinkChange,
  onSave,
  onRemove,
  onCancel,
}: EditarLinkApuntesDialogProps) {
  useFocusFieldError(fieldError);

  const errors = fieldError ? [fieldError] : [];

  return (
    <Dialog
      open={open}
      dismissOnOverlayClick={false}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !submitting) onCancel();
      }}
    >
      <DialogContent className="max-w-lg">
        <div className="flex items-start justify-between gap-4">
          <DialogTitle
            id="editar-link-apuntes-title"
            className="text-xl font-bold text-franja-dark"
          >
            Link de apuntes
          </DialogTitle>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="text-lg font-bold text-franja-morada disabled:opacity-50"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <p className="mt-3 text-sm font-bold text-franja-muted">
          {codigo} · {nombre}
        </p>

        <DialogDescription className="mt-2 text-sm text-franja-muted">
          Pegá un link de OneDrive o Google Drive. Los estudiantes lo van a ver
          en el banco de apuntes.
        </DialogDescription>

        {error ? (
          <p className="mt-4 text-sm font-bold text-franja-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-4" data-field>
          <label className="block">
            <span className="text-sm font-bold text-franja-dark">Link</span>
            <input
              type="url"
              value={link}
              onChange={(e) => onLinkChange(e.target.value)}
              disabled={submitting}
              placeholder="https://onedrive.live.com/..."
              id="apunte-link"
              {...fieldErrorProps(errors, "apunte-link")}
              className={cn(
                "mt-2 h-12 w-full rounded-lg border border-franja-border px-4 text-base text-franja-dark",
                hasFieldError(errors, "apunte-link") && fieldErrorClassName,
              )}
            />
          </label>
          <FieldError errors={errors} id="apunte-link" announce />
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => void onSave()}
            disabled={submitting || !link.trim()}
            className="inline-flex h-12 items-center justify-center rounded-lg bg-franja-morada px-6 text-sm font-bold text-white disabled:opacity-50"
          >
            {submitting ? "Guardando…" : "Guardar"}
          </button>
          {tieneApuntes ? (
            <button
              type="button"
              onClick={() => void onRemove()}
              disabled={submitting}
              className="text-sm font-bold text-franja-error disabled:opacity-50"
            >
              Quitar link
            </button>
          ) : null}
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="text-sm font-bold text-franja-muted disabled:opacity-50 sm:ml-auto"
          >
            Cancelar
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
