import { isValidDateKey } from "@franja/ui/lib/calendar";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { adminQueryKeys } from "../lib/query-keys";
import type { DataState, EditorUiState } from "../lib/data-state";
import { readEditorUiPreview, readPreviewDataState } from "../lib/data-state";
import { getApiBaseUrl } from "../lib/api";
import { formatLastSavedTime } from "../lib/dates";
import { isoToArgentinaDate, isoToArgentinaTime } from "../lib/event-datetime";
import { buildEventPayload } from "../lib/event-payload";
import {
  createEvent,
  fetchAdminEventById,
  publishEvent,
  updateEvent,
} from "../lib/events-api";
import { getEventErrors, type ValidationIntent } from "../lib/form-validation";
import {
  describeSaveFailure,
  EVENT_SAVE_FIELDS,
  GALLERY_UPLOAD_FAILED,
  IMAGE_UPLOAD_FAILED,
} from "../lib/save-error";
import type {
  AdminEvent,
  ContentEstado,
  GaleriaImagen,
} from "../types/content";
import { useEditorGallery } from "./use-editor-gallery";
import { useEditorValidation } from "./use-editor-validation";
import { useEditorImage } from "./use-editor-image";
import { useUnsavedImageGuard } from "./use-unsaved-image-guard";

type EventEditorMode = "create" | "edit";

type FormState = {
  titulo: string;
  descripcion: string;
  lugar: string;
  categoria: string;
  fecha: string;
  hasta: string;
  horaInicio: string;
  horaFin: string;
  todoElDia: boolean;
  imagenUrl: string | null;
  imagenPublicId: string | null;
};

const emptyForm: FormState = {
  titulo: "",
  descripcion: "",
  lugar: "",
  categoria: "evento",
  fecha: "",
  hasta: "",
  horaInicio: "",
  horaFin: "",
  todoElDia: false,
  imagenUrl: null,
  imagenPublicId: null,
};

function eventToForm(event: AdminEvent): FormState {
  return {
    titulo: event.titulo,
    descripcion: event.descripcion,
    lugar: event.lugar,
    categoria: event.categoria,
    fecha: isoToArgentinaDate(event.inicio),
    hasta: event.todoElDia && event.fin ? isoToArgentinaDate(event.fin) : "",
    horaInicio: isoToArgentinaTime(event.inicio),
    horaFin: event.fin ? isoToArgentinaTime(event.fin) : "",
    todoElDia: event.todoElDia,
    imagenUrl: event.imagenUrl,
    imagenPublicId: event.imagenPublicId,
  };
}

/** Alta de evento: si la vista de calendario mandó `?fecha=YYYY-MM-DD`, se precarga. */
function newEventForm(fechaParam: string | null): FormState {
  if (fechaParam && isValidDateKey(fechaParam)) {
    return { ...emptyForm, fecha: fechaParam };
  }
  return emptyForm;
}

function resolveDataState(
  preview: DataState | null,
  fetchState: "loading" | "error" | "ok",
  notFound: boolean,
): DataState {
  if (preview) {
    return preview;
  }
  if (fetchState === "loading") {
    return "cargando";
  }
  if (fetchState === "error") {
    return "error";
  }
  if (notFound) {
    return "vacio";
  }
  return "ok";
}

function buildPayload(form: FormState, galeria: GaleriaImagen[]) {
  return {
    ...buildEventPayload(form),
    imagenUrl: form.imagenUrl,
    imagenPublicId: form.imagenPublicId,
    galeria,
  };
}

export function useEventEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const invalidateEvents = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: adminQueryKeys.events.all,
    });
  }, [queryClient]);
  const location = useLocation();
  const mode: EventEditorMode = id ? "edit" : "create";
  const fechaParam = new URLSearchParams(location.search).get("fecha");

  const previewDataState = readPreviewDataState();
  const previewUi = readEditorUiPreview();

  const seededState = location.state as {
    event?: AdminEvent;
    saveNotice?: string;
  } | null;
  const seeded = seededState?.event;
  const seededSaveNotice = seededState?.saveNotice ?? null;
  const [eventId, setEventId] = useState<string | null>(id ?? null);
  const [estado, setEstado] = useState<ContentEstado>("borrador");
  const [form, setForm] = useState<FormState>(() =>
    seeded && seeded.id === id ? eventToForm(seeded) : newEventForm(fechaParam),
  );
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(
    seeded?.updatedAt ? new Date(seeded.updatedAt) : null,
  );
  const [fetchState, setFetchState] = useState<"loading" | "error" | "ok">(
    mode === "edit" && getApiBaseUrl() ? "loading" : "ok",
  );
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uiState, setUiState] = useState<EditorUiState>(previewUi);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [savedToast, setSavedToast] = useState<{
    id: number;
    message: string;
  } | null>(null);

  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  const {
    imageError,
    saveError,
    previewUrl,
    hasUnsavedImage,
    hasImage: hasSelectedImage,
    handleImageSelect,
    handleRemoveImage,
    ensureImageUploaded,
    markSaveFailed,
    clearSaveError,
  } = useEditorImage("evento", seededSaveNotice);

  const {
    items: galleryItems,
    previewUrls: galleryPreviewUrls,
    galleryError,
    hasUnsavedGallery,
    setFromSaved: setGalleryFromSaved,
    addFiles: addGalleryFiles,
    removeAt: removeGalleryAt,
    move: moveGalleryItem,
    ensureGalleryUploaded,
    markGalleryCommitted,
    clearGalleryError,
  } = useEditorGallery("evento");

  const { confirmLeave } = useUnsavedImageGuard(
    (hasUnsavedImage || hasUnsavedGallery) && !previewDataState,
  );

  const applyImageFields = useCallback((patch: Partial<FormState>) => {
    setForm((current) => ({ ...current, ...patch }));
  }, []);

  const loadEvent = useCallback(async () => {
    if (mode !== "edit" || !id) {
      return;
    }
    if (!getApiBaseUrl()) {
      setFetchState("error");
      return;
    }
    setFetchState("loading");
    setNotFound(false);
    try {
      const event = await fetchAdminEventById(id);
      if (!event) {
        setNotFound(true);
        setFetchState("ok");
        return;
      }
      setEventId(event.id);
      setEstado(event.estado);
      setForm(eventToForm(event));
      setGalleryFromSaved(event.galeria ?? []);
      setLastSavedAt(new Date(event.updatedAt));
      setFetchState("ok");
    } catch {
      setFetchState("error");
    }
  }, [id, mode, setGalleryFromSaved]);

  useEffect(() => {
    if (previewDataState) {
      return;
    }
    void loadEvent();
  }, [loadEvent, previewDataState]);

  useEffect(() => {
    if (seeded && seeded.id === id) {
      setGalleryFromSaved(seeded.galeria ?? []);
    }
  }, [id, seeded, setGalleryFromSaved]);

  const applyForm = useCallback((patch: Partial<FormState>) => {
    setForm((current) => ({ ...current, ...patch }));
  }, []);

  const imageReady = hasSelectedImage(form);

  const getErrors = useCallback(
    (intent: ValidationIntent) =>
      getEventErrors(form, { intent, hasImage: imageReady }),
    [form, imageReady],
  );
  const {
    intent: validationIntent,
    errors,
    fieldErrors,
    validate,
    requestFocus,
    setServerErrors,
    clearServerErrors,
  } = useEditorValidation(
    getErrors,
    previewUi === "validacion" ? "publish" : null,
  );

  const handleFormChange = useCallback(
    (patch: Partial<FormState>) => {
      applyForm(patch);
      clearServerErrors();
    },
    [applyForm, clearServerErrors],
  );

  useEffect(() => {
    if (!savedToast) {
      return;
    }
    const timer = window.setTimeout(() => setSavedToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [savedToast]);

  const dismissSavedToast = useCallback(() => setSavedToast(null), []);

  /** Dice qué falló (red, API o subida) y marca los campos que la API rechazó. */
  const reportSaveFailure = useCallback(
    (error: unknown, prefix = ""): string => {
      const failure = describeSaveFailure(error, EVENT_SAVE_FIELDS);
      const message = prefix + failure.message;
      markSaveFailed(message);
      setServerErrors(failure.fields);
      const first = failure.fields[0];
      if (first) {
        requestFocus(first.id);
      }
      return message;
    },
    [markSaveFailed, requestFocus, setServerErrors],
  );

  const persistDraft = useCallback(async (): Promise<AdminEvent | null> => {
    if (!validate("draft")) {
      return null;
    }
    setBusy(true);
    clearSaveError();
    clearGalleryError();
    clearServerErrors();
    try {
      const formForSave = await ensureImageUploaded(form, applyImageFields);
      if (!formForSave) {
        markSaveFailed(IMAGE_UPLOAD_FAILED);
        return null;
      }
      const galeriaForSave = await ensureGalleryUploaded();
      if (galeriaForSave === null) {
        markSaveFailed(GALLERY_UPLOAD_FAILED);
        return null;
      }

      const payload = buildPayload({ ...form, ...formForSave }, galeriaForSave);
      if (eventId) {
        const event = await updateEvent(eventId, payload);
        setGalleryFromSaved(event.galeria ?? []);
        markGalleryCommitted();
        setLastSavedAt(new Date(event.updatedAt));
        setEstado(event.estado);
        invalidateEvents();
        setSavedToast({
          id: Date.now(),
          message: `Guardamos los cambios de «${payload.titulo}».`,
        });
        return event;
      }
      const event = await createEvent(payload);
      markGalleryCommitted();
      invalidateEvents();
      navigate("/eventos", {
        replace: true,
        state: {
          successToast: `Guardamos «${payload.titulo}» como borrador.`,
        },
      });
      return event;
    } catch (error) {
      reportSaveFailure(error);
      return null;
    } finally {
      setBusy(false);
    }
  }, [
    applyImageFields,
    clearGalleryError,
    clearSaveError,
    clearServerErrors,
    ensureGalleryUploaded,
    ensureImageUploaded,
    eventId,
    form,
    invalidateEvents,
    markGalleryCommitted,
    markSaveFailed,
    navigate,
    reportSaveFailure,
    setGalleryFromSaved,
    validate,
  ]);

  const handleSaveDraft = useCallback(() => {
    void persistDraft();
  }, [persistDraft]);

  const handlePublishClick = useCallback(() => {
    if (!validate("publish")) {
      return;
    }
    setUiState("confirmar");
  }, [validate]);

  const handlePublishConfirm = useCallback(async () => {
    if (!validate("publish")) {
      setUiState(null);
      return;
    }
    setBusy(true);
    clearSaveError();
    clearGalleryError();
    clearServerErrors();
    // Si falla la publicación de uno nuevo, el borrador ya existe.
    let createdDraft: AdminEvent | null = null;
    try {
      const formForSave = await ensureImageUploaded(form, applyImageFields);
      if (!formForSave || !formForSave.imagenUrl) {
        if (!formForSave) {
          markSaveFailed(IMAGE_UPLOAD_FAILED);
        }
        setUiState(null);
        requestFocus("event-image");
        return;
      }
      const galeriaForSave = await ensureGalleryUploaded();
      if (galeriaForSave === null) {
        markSaveFailed(GALLERY_UPLOAD_FAILED);
        setUiState(null);
        return;
      }

      const payload = buildPayload({ ...form, ...formForSave }, galeriaForSave);
      let currentId = eventId;
      if (!currentId) {
        const created = await createEvent(payload);
        createdDraft = created;
        currentId = created.id;
        setEventId(created.id);
        setGalleryFromSaved(created.galeria ?? []);
        markGalleryCommitted();
      } else {
        const updated = await updateEvent(currentId, payload);
        setGalleryFromSaved(updated.galeria ?? []);
        markGalleryCommitted();
        setLastSavedAt(new Date(updated.updatedAt));
      }
      await publishEvent(currentId);
      invalidateEvents();
      navigate("/eventos", {
        replace: true,
        state: { successToast: `Publicamos «${payload.titulo}».` },
      });
    } catch (error) {
      const message = reportSaveFailure(
        error,
        createdDraft
          ? "Guardamos el borrador, pero no pudimos publicarlo. "
          : "",
      );
      setUiState(null);
      if (createdDraft) {
        invalidateEvents();
        navigate(`/eventos/${createdDraft.id}/editar`, {
          replace: true,
          state: { event: createdDraft, saveNotice: message },
        });
      }
    } finally {
      setBusy(false);
    }
  }, [
    applyImageFields,
    clearGalleryError,
    clearSaveError,
    clearServerErrors,
    ensureGalleryUploaded,
    ensureImageUploaded,
    eventId,
    form,
    invalidateEvents,
    markGalleryCommitted,
    markSaveFailed,
    navigate,
    reportSaveFailure,
    setGalleryFromSaved,
    requestFocus,
    validate,
  ]);

  const handleImageChange = useCallback(
    (file: File | null) => {
      handleImageSelect(file);
    },
    [handleImageSelect],
  );

  const handleClearImage = useCallback(() => {
    handleRemoveImage(applyImageFields);
  }, [applyImageFields, handleRemoveImage]);

  const handleCancelNavigate = useCallback(
    (event: { preventDefault: () => void }) => {
      if (!hasUnsavedImage && !hasUnsavedGallery) {
        return;
      }
      event.preventDefault();
      if (confirmLeave()) {
        navigate("/eventos");
      }
    },
    [confirmLeave, hasUnsavedGallery, hasUnsavedImage, navigate],
  );

  const retry = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("estado");
    window.location.href = url.toString();
  }, []);

  const dataState = resolveDataState(previewDataState, fetchState, notFound);
  const confirmOpen = uiState === "confirmar" || previewUi === "confirmar";

  return {
    mode,
    estado,
    form,
    applyForm: handleFormChange,
    dataState,
    busy,
    imageError,
    saveError,
    galleryError,
    galleryItems,
    galleryPreviewUrls,
    imagePreviewUrl: previewUrl(form.imagenUrl),
    hasImage: imageReady,
    addGalleryFiles,
    removeGalleryAt,
    moveGalleryUp: (index: number) => moveGalleryItem(index, -1),
    moveGalleryDown: (index: number) => moveGalleryItem(index, 1),
    lastSavedLabel: lastSavedAt
      ? `Guardado por última vez a las ${formatLastSavedTime(lastSavedAt)} h`
      : null,
    confirmOpen,
    validationIntent,
    errors,
    fieldErrors,
    savedToast,
    dismissSavedToast,
    focusError: requestFocus,
    setUiState,
    selection,
    setSelection,
    bodyRef,
    handleSaveDraft,
    handlePublishClick,
    handlePublishConfirm,
    handleImageChange,
    handleClearImage,
    handleCancelNavigate,
    retry,
  };
}
