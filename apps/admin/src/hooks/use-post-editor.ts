import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { adminQueryKeys } from "../lib/query-keys";
import type { DataState, EditorUiState } from "../lib/data-state";
import { readEditorUiPreview, readPreviewDataState } from "../lib/data-state";
import { getApiBaseUrl } from "../lib/api";
import { getPostErrors, type ValidationIntent } from "../lib/form-validation";
import {
  describeSaveFailure,
  GALLERY_UPLOAD_FAILED,
  IMAGE_UPLOAD_FAILED,
  POST_SAVE_FIELDS,
} from "../lib/save-error";
import { formatLastSavedTime } from "../lib/dates";
import { deriveResumen } from "../lib/resumen";
import {
  createPost,
  fetchAdminPostById,
  publishPost,
  updatePost,
} from "../lib/posts-api";
import type { AdminPost, ContentEstado, GaleriaImagen } from "../types/content";
import { useEditorGallery } from "./use-editor-gallery";
import { useEditorValidation } from "./use-editor-validation";
import { useEditorImage } from "./use-editor-image";
import { isPostFormDirty } from "../lib/post-form-dirty";
import { useBeforeUnloadGuard } from "./use-unsaved-image-guard";

type PostEditorMode = "create" | "edit";

type FormState = {
  titulo: string;
  cuerpo: string;
  imagenUrl: string | null;
  imagenPublicId: string | null;
};

const emptyForm: FormState = {
  titulo: "",
  cuerpo: "",
  imagenUrl: null,
  imagenPublicId: null,
};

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
    titulo: form.titulo.trim(),
    resumen: deriveResumen(form.cuerpo),
    cuerpo: form.cuerpo.trim(),
    imagenUrl: form.imagenUrl,
    imagenPublicId: form.imagenPublicId,
    galeria,
  };
}

export function usePostEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const invalidatePosts = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: adminQueryKeys.posts.all });
  }, [queryClient]);
  const location = useLocation();
  const mode: PostEditorMode = id ? "edit" : "create";

  const previewDataState = readPreviewDataState();
  const previewUi = readEditorUiPreview();

  const seededState = location.state as {
    post?: AdminPost;
    saveNotice?: string;
  } | null;
  const seeded = seededState?.post;
  const seededSaveNotice = seededState?.saveNotice ?? null;
  const [postId, setPostId] = useState<string | null>(id ?? null);
  const [estado, setEstado] = useState<ContentEstado>("borrador");
  const [form, setForm] = useState<FormState>(() =>
    seeded && seeded.id === id
      ? {
          titulo: seeded.titulo,
          cuerpo: seeded.cuerpo,
          imagenUrl: seeded.imagenUrl,
          imagenPublicId: seeded.imagenPublicId,
        }
      : emptyForm,
  );
  // Estado inicial contra el que se mide el cambio: vacío en una novedad nueva
  // y lo que devolvió el servidor (o lo último guardado) en una edición.
  const [initialForm, setInitialForm] = useState<FormState>(() =>
    seeded && seeded.id === id
      ? {
          titulo: seeded.titulo,
          cuerpo: seeded.cuerpo,
          imagenUrl: seeded.imagenUrl,
          imagenPublicId: seeded.imagenPublicId,
        }
      : emptyForm,
  );
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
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
    hasImage,
    handleImageSelect,
    handleRemoveImage,
    ensureImageUploaded,
    markSaveFailed,
    clearSaveError,
  } = useEditorImage("novedad", seededSaveNotice);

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
  } = useEditorGallery("novedad");

  const isDirty =
    isPostFormDirty(form, initialForm) || hasUnsavedImage || hasUnsavedGallery;
  useBeforeUnloadGuard(isDirty && !previewDataState);

  const applyImageFields = useCallback((patch: Partial<FormState>) => {
    setForm((current) => ({ ...current, ...patch }));
  }, []);

  const loadPost = useCallback(async () => {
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
      const post = await fetchAdminPostById(id);
      if (!post) {
        setNotFound(true);
        setFetchState("ok");
        return;
      }
      setPostId(post.id);
      setEstado(post.estado);
      const loaded: FormState = {
        titulo: post.titulo,
        cuerpo: post.cuerpo,
        imagenUrl: post.imagenUrl,
        imagenPublicId: post.imagenPublicId,
      };
      setForm(loaded);
      setInitialForm(loaded);
      setGalleryFromSaved(post.galeria ?? []);
      setLastSavedAt(new Date(post.updatedAt));
      setFetchState("ok");
    } catch {
      setFetchState("error");
    }
  }, [id, mode, setGalleryFromSaved]);

  useEffect(() => {
    if (previewDataState) {
      return;
    }
    void loadPost();
  }, [loadPost, previewDataState]);

  useEffect(() => {
    if (seeded && seeded.id === id) {
      setGalleryFromSaved(seeded.galeria ?? []);
    }
  }, [id, seeded, setGalleryFromSaved]);

  const applyForm = useCallback((patch: Partial<FormState>) => {
    setForm((current) => ({ ...current, ...patch }));
  }, []);

  const getErrors = useCallback(
    (intent: ValidationIntent) =>
      getPostErrors(form, { intent, hasImage: hasImage(form) }),
    [form, hasImage],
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
      const failure = describeSaveFailure(error, POST_SAVE_FIELDS);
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

  const persistDraft = useCallback(async (): Promise<AdminPost | null> => {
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
      if (postId) {
        const post = await updatePost(postId, payload);
        setInitialForm({
          titulo: post.titulo,
          cuerpo: post.cuerpo,
          imagenUrl: post.imagenUrl,
          imagenPublicId: post.imagenPublicId,
        });
        setGalleryFromSaved(post.galeria ?? []);
        markGalleryCommitted();
        setLastSavedAt(new Date(post.updatedAt));
        setEstado(post.estado);
        invalidatePosts();
        setSavedToast({
          id: Date.now(),
          message: `Guardamos los cambios de «${payload.titulo}».`,
        });
        return post;
      }
      const post = await createPost(payload);
      markGalleryCommitted();
      invalidatePosts();
      navigate("/novedades", {
        replace: true,
        state: {
          successToast: `Guardamos «${payload.titulo}» como borrador.`,
        },
      });
      return post;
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
    form,
    invalidatePosts,
    markGalleryCommitted,
    markSaveFailed,
    navigate,
    postId,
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
    let createdDraft: AdminPost | null = null;
    try {
      const formForSave = await ensureImageUploaded(form, applyImageFields);
      if (!formForSave || !formForSave.imagenUrl) {
        if (!formForSave) {
          markSaveFailed(IMAGE_UPLOAD_FAILED);
        }
        setUiState(null);
        requestFocus("post-image");
        return;
      }
      const galeriaForSave = await ensureGalleryUploaded();
      if (galeriaForSave === null) {
        markSaveFailed(GALLERY_UPLOAD_FAILED);
        setUiState(null);
        return;
      }

      const payload = buildPayload({ ...form, ...formForSave }, galeriaForSave);
      let currentId = postId;
      if (!currentId) {
        const created = await createPost(payload);
        createdDraft = created;
        currentId = created.id;
        setPostId(created.id);
        setGalleryFromSaved(created.galeria ?? []);
        markGalleryCommitted();
      } else {
        const updated = await updatePost(currentId, payload);
        setGalleryFromSaved(updated.galeria ?? []);
        markGalleryCommitted();
        setLastSavedAt(new Date(updated.updatedAt));
      }
      await publishPost(currentId);
      invalidatePosts();
      navigate("/novedades", {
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
        invalidatePosts();
        navigate(`/novedades/${createdDraft.id}/editar`, {
          replace: true,
          state: { post: createdDraft, saveNotice: message },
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
    form,
    invalidatePosts,
    markGalleryCommitted,
    markSaveFailed,
    navigate,
    postId,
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
      if (!isDirty) {
        return;
      }
      event.preventDefault();
      setLeaveDialogOpen(true);
    },
    [isDirty],
  );

  const closeLeaveDialog = useCallback(() => setLeaveDialogOpen(false), []);

  const discardAndLeave = useCallback(() => {
    setLeaveDialogOpen(false);
    navigate("/novedades");
  }, [navigate]);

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
    hasImage: hasImage(form),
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
    leaveDialogOpen,
    closeLeaveDialog,
    discardAndLeave,
    retry,
    navigate,
  };
}
