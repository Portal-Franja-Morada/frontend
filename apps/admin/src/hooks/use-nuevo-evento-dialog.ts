import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { adminQueryKeys } from "../lib/query-keys";
import { createEvent } from "../lib/events-api";
import { buildEventPayload, type EventFormValues } from "../lib/event-payload";
import { getQuickEventErrors } from "../lib/form-validation";
import type { FieldError } from "../lib/form-validation";
import { describeSaveFailure, EVENT_SAVE_FIELDS } from "../lib/save-error";

type UseNuevoEventoDialogOptions = {
  year: number;
  month: number;
  /** Se avisa con el evento creado y el día cargado en el formulario. */
  onSaved: (saved: { titulo: string; fecha: string }) => void;
};

const emptyForm: EventFormValues = {
  titulo: "",
  descripcion: "",
  lugar: "",
  categoria: "evento",
  fecha: "",
  hasta: "",
  horaInicio: "",
  horaFin: "",
  todoElDia: false,
};

/** Alta rápida desde el calendario: formulario en el día elegido, sin salir de la página. */
export function useNuevoEventoDialog({
  year,
  month,
  onSaved,
}: UseNuevoEventoDialogOptions) {
  const queryClient = useQueryClient();
  const [dayKey, setDayKey] = useState<string | null>(null);
  const [form, setForm] = useState<EventFormValues>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const openDialog = useCallback((day: string) => {
    setForm({ ...emptyForm, fecha: day });
    setFieldErrors([]);
    setSaveError(null);
    setDayKey(day);
  }, []);

  const closeDialog = useCallback(() => {
    if (!busy) {
      setDayKey(null);
    }
  }, [busy]);

  const applyForm = useCallback((patch: Partial<EventFormValues>) => {
    setForm((current) => ({ ...current, ...patch }));
    setFieldErrors([]);
  }, []);

  const submit = useCallback(async () => {
    if (!dayKey || busy) {
      return;
    }
    const errors = getQuickEventErrors(form);
    if (errors.length > 0) {
      setFieldErrors(errors);
      return;
    }
    setBusy(true);
    setSaveError(null);
    try {
      const created = await createEvent(buildEventPayload(form));
      void queryClient.invalidateQueries({
        queryKey: adminQueryKeys.events.calendar(year, month),
      });
      setDayKey(null);
      onSaved({ titulo: created.titulo, fecha: form.fecha });
    } catch (error) {
      const failure = describeSaveFailure(error, EVENT_SAVE_FIELDS);
      setSaveError(failure.message);
      setFieldErrors(failure.fields);
    } finally {
      setBusy(false);
    }
  }, [busy, dayKey, form, month, onSaved, queryClient, year]);

  return {
    open: dayKey !== null,
    form,
    fieldErrors,
    saveError,
    busy,
    openDialog,
    closeDialog,
    applyForm,
    submit,
  };
}
