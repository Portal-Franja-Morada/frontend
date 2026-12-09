import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@franja/ui/components/dialog";

export function DeleteImportDialog({
  open,
  deleting,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  deleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog
      open={open}
      destructive
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <DialogContent>
        <DialogTitle
          id="delete-import-title"
          className="whitespace-pre-line text-[26px] font-bold text-franja-dark"
        >
          ¿BORRAMOS LO IMPORTADO{"\n"}DEL SIU?
        </DialogTitle>
        <DialogDescription className="mt-2 text-base text-franja-muted">
          Se borra lo que vino del SIU. Lo que editaste a mano se mantiene.
        </DialogDescription>
        <div className="mt-6 space-y-3">
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada text-sm font-bold text-white disabled:opacity-60"
          >
            Sí, borrar
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-[50px] w-full items-center justify-center rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada"
          >
            Cancelar
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
