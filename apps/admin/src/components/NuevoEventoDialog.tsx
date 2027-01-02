import { Button } from "@franja/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@franja/ui/components/dialog";
import { CATEGORIAS_EVENTO, categoriaEvento } from "@franja/ui/lib/categorias";
import { cn } from "@franja/ui/lib/utils";
import { useFocusFieldError } from "../hooks/use-focus-field-error";
import type { EventFormValues } from "../lib/event-payload";
import { DESCRIPCION_MAX, LUGAR_MAX, TITULO_MAX } from "../lib/content-limits";
import type { FieldError as FieldErrorData } from "../lib/form-validation";
import {
  FieldError,
  fieldErrorClassName,
  fieldErrorProps,
  hasFieldError,
} from "./FieldError";

const fieldClassName =
  "h-14 w-full rounded-lg border border-franja-border bg-white px-4 text-base text-franja-dark outline-none transition-colors placeholder:text-franja-muted focus:border-franja-morada disabled:opacity-50";

type NuevoEventoFormProps = {
  form: EventFormValues;
  busy: boolean;
  error: string | null;
  fieldErrors: FieldErrorData[];
  onFormChange: (patch: Partial<EventFormValues>) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

/** Campos del alta rápida: título, categoría, día o rango, horas y opcionales. */
export function NuevoEventoForm({
  form,
  busy,
  error,
  fieldErrors,
  onFormChange,
  onSubmit,
  onCancel,
}: NuevoEventoFormProps) {
  useFocusFieldError(fieldErrors[0] ?? null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="space-y-4">
        <div data-field>
          <label
            htmlFor="event-title"
            className="text-sm font-bold text-franja-dark"
          >
            Título *
          </label>
          <input
            id="event-title"
            type="text"
            maxLength={TITULO_MAX}
            value={form.titulo}
            onChange={(event) => onFormChange({ titulo: event.target.value })}
            className={cn(
              fieldClassName,
              "mt-2",
              hasFieldError(fieldErrors, "event-title") && fieldErrorClassName,
            )}
            {...fieldErrorProps(fieldErrors, "event-title")}
            disabled={busy}
          />
          <FieldError errors={fieldErrors} id="event-title" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div data-field>
            <label
              htmlFor="event-categoria"
              className="text-sm font-bold text-franja-dark"
            >
              Categoría
            </label>
            <div className="mt-2 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-franja-border"
                style={{
                  backgroundColor: categoriaEvento(form.categoria).color,
                }}
              />
              <select
                id="event-categoria"
                value={form.categoria}
                onChange={(event) =>
                  onFormChange({ categoria: event.target.value })
                }
                className={fieldClassName}
                disabled={busy}
              >
                {CATEGORIAS_EVENTO.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div data-field>
            <label
              htmlFor="event-date"
              className="text-sm font-bold text-franja-dark"
            >
              Día *
            </label>
            <input
              id="event-date"
              type="date"
              value={form.fecha}
              onChange={(event) => onFormChange({ fecha: event.target.value })}
              className={cn(
                fieldClassName,
                "mt-2",
                hasFieldError(fieldErrors, "event-date") && fieldErrorClassName,
              )}
              {...fieldErrorProps(fieldErrors, "event-date")}
              disabled={busy}
            />
            <FieldError errors={fieldErrors} id="event-date" />
          </div>
        </div>

        <div className="flex items-center">
          <label
            htmlFor="event-all-day"
            className="flex items-center gap-2 text-sm font-bold text-franja-dark"
          >
            <input
              id="event-all-day"
              type="checkbox"
              checked={form.todoElDia}
              onChange={(event) =>
                onFormChange({ todoElDia: event.target.checked })
              }
              className="h-5 w-5 accent-franja-morada"
              disabled={busy}
            />
            Todo el día
          </label>
        </div>

        {form.todoElDia ? (
          <div data-field>
            <label
              htmlFor="event-until"
              className="text-sm font-bold text-franja-dark"
            >
              Hasta{" "}
              <span className="font-normal text-franja-muted">(opcional)</span>
            </label>
            <input
              id="event-until"
              type="date"
              min={form.fecha || undefined}
              value={form.hasta}
              onChange={(event) => onFormChange({ hasta: event.target.value })}
              className={cn(
                fieldClassName,
                "mt-2",
                hasFieldError(fieldErrors, "event-until") &&
                  fieldErrorClassName,
              )}
              {...fieldErrorProps(fieldErrors, "event-until")}
              disabled={busy}
            />
            <FieldError errors={fieldErrors} id="event-until" />
            <p className="mt-2 text-[13px] text-franja-muted">
              Para un rango de días. Vacío = un solo día.
            </p>
          </div>
        ) : (
          <div data-field>
            <span className="text-sm font-bold text-franja-dark">
              Horario *
            </span>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="event-time-start"
                {...fieldErrorProps(fieldErrors, "event-time-start")}
                type="time"
                value={form.horaInicio}
                onChange={(event) =>
                  onFormChange({ horaInicio: event.target.value })
                }
                className={cn(
                  fieldClassName,
                  "min-w-0 flex-1",
                  hasFieldError(fieldErrors, "event-time-start") &&
                    fieldErrorClassName,
                )}
                disabled={busy}
                aria-label="Hora de inicio"
              />
              <span className="text-sm text-franja-muted">a</span>
              <input
                id="event-time-end"
                {...fieldErrorProps(fieldErrors, "event-time-end")}
                type="time"
                value={form.horaFin}
                onChange={(event) =>
                  onFormChange({ horaFin: event.target.value })
                }
                className={cn(
                  fieldClassName,
                  "min-w-0 flex-1",
                  hasFieldError(fieldErrors, "event-time-end") &&
                    fieldErrorClassName,
                )}
                disabled={busy}
                aria-label="Hora de fin"
              />
            </div>
            <FieldError errors={fieldErrors} id="event-time-start" />
            <FieldError errors={fieldErrors} id="event-time-end" />
          </div>
        )}

        <div data-field>
          <label
            htmlFor="event-place"
            className="text-sm font-bold text-franja-dark"
          >
            Lugar{" "}
            <span className="font-normal text-franja-muted">(opcional)</span>
          </label>
          <input
            id="event-place"
            type="text"
            maxLength={LUGAR_MAX}
            value={form.lugar}
            onChange={(event) => onFormChange({ lugar: event.target.value })}
            className={cn(
              fieldClassName,
              "mt-2",
              hasFieldError(fieldErrors, "event-place") && fieldErrorClassName,
            )}
            {...fieldErrorProps(fieldErrors, "event-place")}
            disabled={busy}
          />
          <FieldError errors={fieldErrors} id="event-place" />
        </div>

        <div data-field>
          <label
            htmlFor="event-description"
            className="text-sm font-bold text-franja-dark"
          >
            Descripción{" "}
            <span className="font-normal text-franja-muted">(opcional)</span>
          </label>
          <textarea
            id="event-description"
            rows={4}
            maxLength={DESCRIPCION_MAX}
            value={form.descripcion}
            onChange={(event) =>
              onFormChange({ descripcion: event.target.value })
            }
            className="mt-2 w-full rounded-lg border border-franja-border bg-white px-4 py-3 text-base text-franja-dark outline-none transition-colors placeholder:text-franja-muted focus:border-franja-morada disabled:opacity-50"
            {...fieldErrorProps(fieldErrors, "event-description")}
            disabled={busy}
          />
          <FieldError errors={fieldErrors} id="event-description" />
        </div>
      </div>

      {error ? (
        <p className="mt-4 text-sm font-bold text-franja-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button
          type="submit"
          disabled={busy}
          className="h-12 rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90"
        >
          {busy ? "Guardando…" : "Guardar evento"}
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
    </form>
  );
}

type NuevoEventoDialogProps = NuevoEventoFormProps & {
  open: boolean;
};

export function NuevoEventoDialog({
  open,
  ...formProps
}: NuevoEventoDialogProps) {
  return (
    <Dialog
      open={open}
      dismissOnOverlayClick={false}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !formProps.busy) formProps.onCancel();
      }}
    >
      <DialogContent layout="admin">
        <DialogTitle
          id="nuevo-evento-title"
          className="text-xl font-bold text-franja-dark"
        >
          Nuevo evento
        </DialogTitle>
        <DialogDescription className="mt-3 text-sm text-franja-muted">
          Cargalo rápido acá; después lo editás en la lista de eventos.
        </DialogDescription>
        <NuevoEventoForm {...formProps} />
      </DialogContent>
    </Dialog>
  );
}
