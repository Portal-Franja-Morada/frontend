import { EmptyState } from "@franja/ui/components/empty-state";
import { ErrorState } from "@franja/ui/components/error-state";
import { LoadingState } from "@franja/ui/components/loading-state";
import { cn } from "@franja/ui/lib/utils";
import { useId, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import { CharacterCounter } from "../components/CharacterCounter";
import { ContentActionToast } from "../components/ContentActionToast";
import { DeleteContentDialog } from "../components/DeleteContentDialog";
import { EditorGallerySection } from "../components/EditorGallerySection";
import { HoldToPublishButton } from "../components/HoldToPublishButton";
import {
  FieldError,
  fieldErrorClassName,
  fieldErrorProps,
  hasFieldError,
} from "../components/FieldError";
import { MarkdownToolbar } from "../components/MarkdownToolbar";
import {
  PublishConfirmOverlay,
  ValidationOverlay,
} from "../components/PostEditorOverlays";
import { PostEditorPreview } from "../components/PostEditorPreview";
import { PostStatusBadge } from "../components/PostStatusBadge";
import { UnsavedChangesDialog } from "../components/UnsavedChangesDialog";
import { useDeleteContent } from "../hooks/use-delete-content";
import { usePostEditor } from "../hooks/use-post-editor";
import { useScrollClearOfToast } from "../hooks/use-scroll-clear-of-toast";
import { counterIdFor, CUERPO_MAX, TITULO_MAX } from "../lib/content-limits";
import { validationSummary } from "../lib/form-validation";

const fieldClassName =
  "h-14 w-full rounded-lg border border-franja-border bg-white px-4 text-base text-franja-dark outline-none transition-colors placeholder:text-franja-muted focus:border-franja-morada";

export function NovedadEditorPage() {
  const navigate = useNavigate();
  const { id: routePostId } = useParams<{ id: string }>();
  const {
    mode,
    estado,
    form,
    applyForm,
    dataState,
    busy,
    imageError,
    saveError,
    imagePreviewUrl,
    hasImage,
    lastSavedLabel,
    confirmOpen,
    validationIntent,
    errors,
    fieldErrors,
    savedToast,
    dismissSavedToast,
    focusError,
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
    galleryError,
    galleryItems,
    galleryPreviewUrls,
    addGalleryFiles,
    removeGalleryAt,
    moveGalleryUp,
    moveGalleryDown,
    retry,
  } = usePostEditor();

  const {
    deleteOpen,
    deleteTitulo,
    deleting,
    dialogError,
    toast,
    openDelete,
    closeDelete,
    confirmDelete,
    dismissToast,
  } = useDeleteContent({
    kind: "post",
    onDeleted: () => {
      const label = form.titulo.trim() || "Sin título";
      navigate("/novedades", {
        state: { deletedToast: `Eliminamos «${label}».` },
      });
    },
    onRefresh: () => {
      navigate("/novedades");
    },
  });

  const formBusy = busy || deleting;
  const actionsRef = useRef<HTMLDivElement>(null);
  const publishHintId = useId();
  useScrollClearOfToast(actionsRef, savedToast);
  const isCreate = mode === "create";
  const heading = isCreate ? "CREAR NOVEDAD" : "EDITAR NOVEDAD";
  const breadcrumbTail = isCreate ? "Nueva publicación" : "Editar publicación";

  return (
    <AdminLayout>
      <main className="flex flex-1 flex-col gap-8 px-5 py-8 lg:px-10 lg:py-10">
        <nav aria-label="Recorrido" className="text-[13px] text-franja-muted">
          <Link to="/novedades" className="hover:text-franja-morada">
            Administración / Novedades
          </Link>
          <span aria-hidden="true"> / </span>
          <span>{breadcrumbTail}</span>
        </nav>

        <div>
          <h1 className="text-[26px] font-bold text-franja-dark lg:text-[36px]">
            {heading}
          </h1>
          <p className="mt-2 text-base text-franja-muted">
            Completá la información y revisala antes de publicar.
          </p>
        </div>

        {dataState === "cargando" ? <LoadingState /> : null}
        {dataState === "vacio" ? (
          <EmptyState message="No encontramos esta novedad." />
        ) : null}
        {dataState === "error" ? <ErrorState onRetry={retry} /> : null}

        {dataState === "ok" ? (
          <>
            {validationIntent && errors[0] ? (
              <ValidationOverlay
                message={validationSummary(errors)}
                note={
                  validationIntent === "publish"
                    ? "No se publicó nada. Tus cambios se conservan."
                    : "No se guardó nada. Tus cambios se conservan."
                }
                onBack={() => focusError(errors[0]!.id)}
              />
            ) : null}

            <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1fr_360px]">
              <section className="rounded-[10px] border border-franja-border bg-white p-5 lg:p-8">
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <PostStatusBadge estado={estado} />
                  <p className="text-[13px] text-franja-muted">
                    Los campos con * son obligatorios.
                  </p>
                </div>

                <div className="space-y-6">
                  <div data-field>
                    <label
                      htmlFor="post-title"
                      className="text-sm font-bold text-franja-dark"
                    >
                      Título *
                    </label>
                    <input
                      id="post-title"
                      type="text"
                      maxLength={TITULO_MAX}
                      value={form.titulo}
                      onChange={(event) =>
                        applyForm({ titulo: event.target.value })
                      }
                      className={cn(
                        fieldClassName,
                        "mt-2",
                        hasFieldError(fieldErrors, "post-title") &&
                          fieldErrorClassName,
                      )}
                      {...fieldErrorProps(
                        fieldErrors,
                        "post-title",
                        counterIdFor(
                          "post-title-count",
                          form.titulo.length,
                          TITULO_MAX,
                        ),
                      )}
                      disabled={formBusy}
                    />
                    <FieldError errors={fieldErrors} id="post-title" />
                    <CharacterCounter
                      id="post-title-count"
                      length={form.titulo.length}
                      max={TITULO_MAX}
                    />
                  </div>

                  <div data-field>
                    <span className="text-sm font-bold text-franja-dark">
                      Imagen destacada *
                    </span>
                    {imagePreviewUrl ? (
                      <img
                        src={imagePreviewUrl}
                        alt=""
                        className="mt-2 h-[200px] w-full rounded-lg object-cover"
                      />
                    ) : (
                      <div className="mt-2 flex h-[200px] items-center justify-center rounded-lg border border-dashed border-franja-border bg-franja-surface text-sm text-franja-muted">
                        Sin imagen seleccionada
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap gap-3">
                      <label
                        className={cn(
                          "inline-flex h-12 cursor-pointer items-center justify-center rounded-lg border border-franja-border bg-white px-5 text-sm font-bold text-franja-morada hover:bg-franja-surface focus-within:ring-2 focus-within:ring-franja-morada",
                          hasFieldError(fieldErrors, "post-image") &&
                            "border-franja-error focus-within:ring-franja-error",
                        )}
                      >
                        {hasImage ? "Cambiar imagen" : "Elegir imagen"}
                        <input
                          id="post-image"
                          type="file"
                          {...fieldErrorProps(fieldErrors, "post-image")}
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          disabled={formBusy}
                          onChange={(event) =>
                            handleImageChange(event.target.files?.[0] ?? null)
                          }
                        />
                      </label>
                      {hasImage ? (
                        <button
                          type="button"
                          disabled={formBusy}
                          onClick={handleClearImage}
                          className="inline-flex h-12 items-center justify-center rounded-lg border border-franja-border bg-white px-5 text-sm font-bold text-franja-morada hover:bg-franja-surface disabled:opacity-50"
                        >
                          Quitar imagen
                        </button>
                      ) : null}
                    </div>
                    <FieldError errors={fieldErrors} id="post-image" />
                    <p className="mt-2 text-[13px] text-franja-muted">
                      JPG, PNG o WEBP · Hasta 2 MB
                      <br />
                      Recomendado: 1200 × 700 px
                      <br />
                      La imagen se sube al guardar o publicar.
                    </p>
                    {imageError ? (
                      <p
                        className="mt-2 text-sm text-franja-error"
                        role="alert"
                      >
                        {imageError}
                      </p>
                    ) : null}
                  </div>

                  <EditorGallerySection
                    items={galleryItems}
                    previewUrls={galleryPreviewUrls}
                    disabled={formBusy}
                    galleryError={galleryError}
                    onAddFiles={addGalleryFiles}
                    onRemove={removeGalleryAt}
                    onMoveUp={moveGalleryUp}
                    onMoveDown={moveGalleryDown}
                  />

                  <div data-field>
                    <label
                      htmlFor="post-body"
                      className="text-sm font-bold text-franja-dark"
                    >
                      Cuerpo de la novedad *
                    </label>
                    <div
                      className={cn(
                        "mt-2 overflow-hidden rounded-lg border border-franja-border focus-within:border-franja-morada",
                        hasFieldError(fieldErrors, "post-body") &&
                          "border-franja-error ring-franja-error/30 focus-within:border-franja-error focus-within:ring-2",
                      )}
                    >
                      <MarkdownToolbar
                        disabled={formBusy}
                        value={form.cuerpo}
                        selectionStart={selection.start}
                        selectionEnd={selection.end}
                        onInsert={(next, start, end) => {
                          applyForm({ cuerpo: next });
                          setSelection({ start, end });
                          requestAnimationFrame(() => {
                            const field = bodyRef.current;
                            if (field) {
                              field.focus();
                              field.setSelectionRange(start, end);
                            }
                          });
                        }}
                      />
                      <textarea
                        ref={bodyRef}
                        id="post-body"
                        rows={12}
                        value={form.cuerpo}
                        onChange={(event) =>
                          applyForm({ cuerpo: event.target.value })
                        }
                        onSelect={(event) => {
                          const target = event.currentTarget;
                          setSelection({
                            start: target.selectionStart,
                            end: target.selectionEnd,
                          });
                        }}
                        className="w-full resize-y border-0 bg-white px-4 py-3 text-base text-franja-dark outline-none"
                        {...fieldErrorProps(
                          fieldErrors,
                          "post-body",
                          counterIdFor(
                            "post-body-count",
                            form.cuerpo.trim().length,
                            CUERPO_MAX,
                          ),
                        )}
                        disabled={formBusy}
                      />
                    </div>
                    <FieldError errors={fieldErrors} id="post-body" />
                    <CharacterCounter
                      id="post-body-count"
                      length={form.cuerpo.trim().length}
                      max={CUERPO_MAX}
                    />
                  </div>
                </div>

                {lastSavedLabel ? (
                  <p className="mt-6 text-[13px] text-franja-muted">
                    {lastSavedLabel}
                  </p>
                ) : null}

                {saveError ? (
                  <p
                    className="mt-6 rounded-lg border border-franja-error/40 bg-franja-error/5 px-4 py-3 text-sm text-franja-error"
                    role="alert"
                  >
                    {saveError}
                  </p>
                ) : null}

                <div
                  ref={actionsRef}
                  className="mt-6 flex scroll-mb-44 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start"
                >
                  <div className="flex flex-col gap-1.5">
                    <HoldToPublishButton
                      disabled={formBusy}
                      busy={formBusy}
                      onComplete={handlePublishClick}
                      describedBy={publishHintId}
                    />
                    <p
                      id={publishHintId}
                      className="text-[13px] text-franja-muted"
                    >
                      Mantené apretado para publicar
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={formBusy}
                    onClick={handleSaveDraft}
                    className="inline-flex h-12 items-center justify-center rounded-lg border border-franja-border bg-white px-5 text-sm font-bold text-franja-morada transition-colors hover:bg-franja-surface disabled:opacity-50"
                  >
                    {formBusy ? "Guardando…" : "Guardar borrador"}
                  </button>
                  {!isCreate && routePostId ? (
                    <button
                      type="button"
                      disabled={formBusy}
                      onClick={() => openDelete(routePostId, form.titulo)}
                      className="inline-flex h-12 items-center justify-center rounded-lg border border-franja-error/40 bg-white px-5 text-sm font-bold text-franja-error transition-colors hover:bg-franja-error/5 disabled:opacity-50"
                    >
                      Eliminar
                    </button>
                  ) : null}
                </div>

                <Link
                  to="/novedades"
                  onClick={handleCancelNavigate}
                  className="mt-4 inline-block text-sm font-bold text-franja-morada"
                >
                  Cancelar y volver al listado
                </Link>
              </section>

              <PostEditorPreview
                titulo={form.titulo}
                cuerpo={form.cuerpo}
                imagenUrl={imagePreviewUrl}
              />
            </div>
          </>
        ) : null}
      </main>

      {confirmOpen ? (
        <PublishConfirmOverlay
          busy={formBusy}
          onCancel={() => setUiState(null)}
          onConfirm={() => void handlePublishConfirm()}
        />
      ) : null}

      {leaveDialogOpen ? (
        <UnsavedChangesDialog
          onKeepEditing={closeLeaveDialog}
          onDiscard={discardAndLeave}
        />
      ) : null}

      {deleteOpen ? (
        <DeleteContentDialog
          titulo={deleteTitulo}
          busy={deleting}
          error={dialogError}
          onCancel={closeDelete}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}

      {toast ? (
        <ContentActionToast message={toast} onDismiss={dismissToast} />
      ) : savedToast ? (
        <ContentActionToast
          key={savedToast.id}
          message={savedToast.message}
          onDismiss={dismissSavedToast}
        />
      ) : null}
    </AdminLayout>
  );
}
