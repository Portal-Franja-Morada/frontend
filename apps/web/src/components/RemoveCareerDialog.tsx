import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@franja/ui/components/dialog";

type RemoveCareerDialogProps = {
  open: boolean;
  careerName: string;
  isOnlyCareer: boolean;
  submitting: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export function removeCareerDialogMessage(
  careerName: string,
  isOnlyCareer = false,
): string {
  if (isOnlyCareer) {
    return `¿Quitar ${careerName}? Es tu única carrera: se borrará tu historial académico y vas a tener que importar de nuevo tu PDF del SIU para usar el historial y el simulador. Esta acción no se puede deshacer.`;
  }
  return `¿Quitar ${careerName} de tus carreras? También se borrará tu historial académico de esta carrera. Esta acción no se puede deshacer.`;
}

export function RemoveCareerDialog({
  open,
  careerName,
  isOnlyCareer,
  submitting,
  error,
  onConfirm,
  onCancel,
}: RemoveCareerDialogProps) {
  return (
    <Dialog
      open={open}
      destructive
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !submitting) onCancel();
      }}
    >
      <DialogContent>
        <div className="flex items-start justify-between gap-4">
          <DialogTitle className="text-xl font-bold text-franja-dark">
            Quitar carrera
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

        <DialogDescription className="mt-3 text-base text-franja-muted">
          {removeCareerDialogMessage(careerName, isOnlyCareer)}
        </DialogDescription>

        {error ? (
          <p className="mt-4 text-sm font-bold text-franja-error">{error}</p>
        ) : null}

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-franja-error text-sm font-bold text-white disabled:opacity-50"
          >
            {submitting ? "Quitando…" : "Quitar carrera"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="flex h-[50px] w-full items-center justify-center rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada disabled:opacity-50"
          >
            Cancelar
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
