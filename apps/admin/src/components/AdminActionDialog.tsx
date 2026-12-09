import { Button } from "@franja/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@franja/ui/components/dialog";

type AdminActionDialogProps = {
  title: string;
  description?: string;
  confirmLabel: string;
  confirmBusyLabel?: string;
  busy?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: "danger" | "primary";
};

export function AdminActionDialog({
  title,
  description,
  confirmLabel,
  confirmBusyLabel,
  busy,
  error,
  onConfirm,
  onCancel,
  variant = "primary",
}: AdminActionDialogProps) {
  const titleId = "admin-action-dialog-title";
  const confirmClassName =
    variant === "danger"
      ? "h-12 rounded-lg bg-franja-error text-sm font-bold text-white hover:bg-franja-error/90"
      : "h-12 rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90";

  return (
    <Dialog
      open
      {...(variant === "danger"
        ? { destructive: true as const }
        : { dismissOnOverlayClick: false })}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !busy) onCancel();
      }}
    >
      <DialogContent layout="admin">
        <DialogTitle
          id={titleId}
          className="text-xl font-bold text-franja-dark"
        >
          {title}
        </DialogTitle>
        {description ? (
          <DialogDescription className="mt-3 text-sm text-franja-muted">
            {description}
          </DialogDescription>
        ) : null}
        {error ? (
          <p className="mt-4 text-sm font-bold text-franja-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={confirmClassName}
          >
            {busy ? (confirmBusyLabel ?? confirmLabel) : confirmLabel}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onCancel}
            className="h-12 rounded-lg border-franja-border bg-white text-sm font-bold text-franja-morada"
          >
            Cancelar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
