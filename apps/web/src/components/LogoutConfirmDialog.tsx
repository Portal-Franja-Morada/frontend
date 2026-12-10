import { cn } from "@franja/ui/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@franja/ui/components/dialog";

type LogoutConfirmDialogProps = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function LogoutConfirmDialog({
  open,
  onConfirm,
  onCancel,
}: LogoutConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      destructive
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <DialogContent>
        <p className="text-xs font-bold uppercase tracking-wide text-franja-morada">
          ¿CERRÁS SESIÓN?
        </p>
        <DialogTitle
          id="logout-title"
          className="mt-3 text-[26px] font-bold text-franja-dark"
        >
          ¿CERRÁS SESIÓN?
        </DialogTitle>
        <DialogDescription className="mt-2 text-base text-franja-muted">
          Para volver a ver tu perfil vas a tener que ingresar de nuevo.
        </DialogDescription>
        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={onConfirm}
            className={cn(
              "flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada text-sm font-bold text-white",
            )}
          >
            Sí, cerrar sesión
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex h-[50px] w-full items-center justify-center rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada"
          >
            Seguir en el portal
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
