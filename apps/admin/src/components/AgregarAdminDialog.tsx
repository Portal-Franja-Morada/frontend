import { Button } from "@franja/ui/components/button";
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
import { adminNombreCompleto } from "../lib/admin-display";
import type { UsuarioBusquedaItem } from "../types/admins";

type AgregarAdminDialogProps = {
  open: boolean;
  query: string;
  results: UsuarioBusquedaItem[];
  selectedUserId: string | null;
  searching: boolean;
  promoting: boolean;
  searched: boolean;
  error: string | null;
  fieldError: FieldErrorData | null;
  onQueryChange: (value: string) => void;
  onSelect: (userId: string) => void;
  onSearch: () => void;
  onConfirm: () => void;
  onCancel: () => void;
};

export function AgregarAdminDialog({
  open,
  query,
  results,
  selectedUserId,
  searching,
  promoting,
  searched,
  error,
  fieldError,
  onQueryChange,
  onSelect,
  onSearch,
  onConfirm,
  onCancel,
}: AgregarAdminDialogProps) {
  useFocusFieldError(fieldError);

  const trimmed = query.trim();
  const canSearch = trimmed.length >= 3 && !searching && !promoting;
  const errors = fieldError ? [fieldError] : [];

  return (
    <Dialog
      open={open}
      dismissOnOverlayClick={false}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !promoting) onCancel();
      }}
    >
      <DialogContent layout="admin">
        <DialogTitle
          id="agregar-admin-title"
          className="text-xl font-bold text-franja-dark"
        >
          Agregar administrador
        </DialogTitle>
        <DialogDescription className="mt-3 text-sm text-franja-muted">
          Buscá por email, DNI o apellido y elegí a quién promover.
        </DialogDescription>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1" data-field>
            <label className="block">
              <span className="sr-only">Buscar usuario</span>
              <input
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                onKeyDown={(event) => {
                  // Con menos de 3 caracteres, onSearch muestra el motivo.
                  if (event.key === "Enter" && !searching && !promoting) {
                    event.preventDefault();
                    onSearch();
                  }
                }}
                placeholder="Email, DNI o apellido…"
                disabled={promoting}
                id="admin-search"
                {...fieldErrorProps(errors, "admin-search")}
                className={cn(
                  "h-14 w-full rounded-lg border border-franja-border bg-white px-4 text-base text-franja-dark outline-none transition-colors placeholder:text-franja-muted focus:border-franja-morada disabled:opacity-50",
                  hasFieldError(errors, "admin-search") && fieldErrorClassName,
                )}
                autoComplete="off"
              />
            </label>
            <FieldError errors={errors} id="admin-search" announce />
          </div>
          <Button
            type="button"
            disabled={!canSearch}
            onClick={onSearch}
            className="h-14 shrink-0 rounded-lg bg-franja-morada px-5 text-sm font-bold text-white hover:bg-franja-morada/90"
          >
            {searching ? "Buscando…" : "Buscar"}
          </Button>
        </div>

        {error ? (
          <p className="mt-4 text-sm font-bold text-franja-error" role="alert">
            {error}
          </p>
        ) : null}

        {searched && !searching ? (
          <div className="mt-6">
            {results.length === 0 ? (
              <p className="text-sm text-franja-muted">
                No encontramos cuentas con ese criterio.
              </p>
            ) : (
              <ul
                className="max-h-64 space-y-2 overflow-y-auto"
                aria-label="Resultados de búsqueda"
              >
                {results.map((usuario) => {
                  const selected = usuario.id === selectedUserId;
                  return (
                    <li key={usuario.id}>
                      <button
                        type="button"
                        disabled={promoting}
                        onClick={() => onSelect(usuario.id)}
                        className={cn(
                          "w-full rounded-lg border px-4 py-3 text-left transition-colors",
                          selected
                            ? "border-franja-morada bg-franja-rose"
                            : "border-franja-border bg-white hover:border-franja-morada/50",
                        )}
                      >
                        <p className="text-sm font-bold text-franja-dark">
                          {adminNombreCompleto(
                            usuario.nombre,
                            usuario.apellido,
                          )}
                        </p>
                        <p className="mt-1 text-[13px] text-franja-muted">
                          {usuario.email}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            disabled={!selectedUserId || promoting || searching}
            onClick={onConfirm}
            className="h-12 rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90"
          >
            {promoting ? "Agregando…" : "Agregar como admin"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={promoting}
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
