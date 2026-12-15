import { Button } from "@franja/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@franja/ui/components/dialog";
import { useRef } from "react";

type UnsavedChangesDialogProps = {
  /** "Seguir editando" o Escape: cierra sin descartar nada. */
  onKeepEditing: () => void;
  onDiscard: () => void;
};

export function UnsavedChangesDialog({
  onKeepEditing,
  onDiscard,
}: UnsavedChangesDialogProps) {
  const keepEditingRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog
      open
      destructive
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onKeepEditing();
      }}
    >
      <DialogContent layout="admin" initialFocus={keepEditingRef}>
        <DialogTitle className="text-xl font-bold text-franja-dark">
          Vas a perder los cambios
        </DialogTitle>
        <DialogDescription className="mt-2 text-sm text-franja-muted">
          Lo que escribiste en esta novedad no se guarda.
        </DialogDescription>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            ref={keepEditingRef}
            type="button"
            onClick={onKeepEditing}
            className="h-12 rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90"
          >
            Seguir editando
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onDiscard}
            className="h-12 rounded-lg border-franja-error/40 bg-white text-sm font-bold text-franja-error hover:bg-franja-error/5"
          >
            Descartar cambios
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
