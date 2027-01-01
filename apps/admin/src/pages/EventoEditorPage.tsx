import { EmptyState } from "@franja/ui/components/empty-state";
import { ErrorState } from "@franja/ui/components/error-state";
import { LoadingState } from "@franja/ui/components/loading-state";
import { CATEGORIAS_EVENTO, categoriaEvento } from "@franja/ui/lib/categorias";
import { cn } from "@franja/ui/lib/utils";
import { useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import { CharacterCounter } from "../components/CharacterCounter";
import { ContentActionToast } from "../components/ContentActionToast";
import { DeleteContentDialog } from "../components/DeleteContentDialog";
import { EditorGallerySection } from "../components/EditorGallerySection";
import {
  FieldError,
  fieldErrorClassName,
  fieldErrorProps,
  hasFieldError,
} from "../components/FieldError";
import { EventDurationHint } from "../components/EventDurationHint";
import { EventEditorPreview } from "../components/EventEditorPreview";
import { MarkdownToolbar } from "../components/MarkdownToolbar";
import {
  PublishConfirmOverlay,
  ValidationOverlay,
} from "../components/PostEditorOverlays";
import { PostStatusBadge } from "../components/PostStatusBadge";
import { useDeleteContent } from "../hooks/use-delete-content";
import { useEventEditor } from "../hooks/use-event-editor";
import { useScrollClearOfToast } from "../hooks/use-scroll-clear-of-toast";
import {
  counterIdFor,
  DESCRIPCION_MAX,
  LUGAR_MAX,
  TITULO_MAX,
} from "../lib/content-limits";
import { validationSummary } from "../lib/form-validation";

const fieldClassName =
  "h-14 w-full rounded-lg border border-franja-border bg-white px-4 text-base text-franja-dark outline-none transition-colors placeholder:text-franja-muted focus:border-franja-morada";

export function EventoEditorPage() {
  const navigate = useNavigate();
  const { id: routeEventId } = useParams<{ id: string }>();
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
    galleryError,
    galleryItems,
    galleryPreviewUrls,
    addGalleryFiles,
    removeGalleryAt,
    moveGalleryUp,
    moveGalleryDown,
    retry,
  } = useEventEditor();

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
    kind: "event",
    onDeleted: () => {
      const label = form.titulo.trim() || "Sin título";
      navigate("/eventos", {
        state: { deletedToast: `Eliminamos «${label}».` },
      });
    },
    onRefresh: () => {
      navigate("/eventos");
    },
  });

  const formBusy = busy || deleting;
  const actionsRef = useRef<HTMLDivElement>(null);
  useScrollClearOfToast(actionsRef, savedToast);
  const isCreate = mode === "create";
  const heading = isCreate ? "CREAR EVENTO" : "EDITAR EVENTO";
  const breadcrumbTail = isCreate ? "Nueva publicación" : "Editar evento";

  return (
    <AdminLayout>
      <main className="flex flex-1 flex-col gap-8 px-5 py-8 lg:px-10 lg:py-10">
        <nav aria-label="Recorrido" className="text-[13px] text-franja-muted">
          <Link to="/eventos" className="hover:text-franja-morada">
            Administración / Eventos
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
          <EmptyState message="No encontramos este evento." />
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
              <section className="@container rounded-[10px] border border-franja-border bg-white p-5 lg:p-8">
                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <PostStatusBadge estado={estado} />
                  <p className="text-[13px] text-franja-muted">
                    Los campos con * son obligatorios.
                  </p>
                </div>

                <div className="space-y-6">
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
                      onChange={(event) =>
                        applyForm({ titulo: event.target.value })
                      }
                      className={cn(
                        fieldClassName,
                        "mt-2",
                        hasFieldError(fieldErrors, "event-title") &&
                          fieldErrorClassName,
                      )}
                      {...fieldErrorProps(
                        fieldErrors,
                        "event-title",
                        counterIdFor(
                          "event-title-count",
                          form.titulo.length,
                          TITULO_MAX,
                        ),
                      )}
                      disabled={formBusy}
                    />
                    <FieldError errors={fieldErrors} id="event-title" />
                    <CharacterCounter
                      id="event-title-count"
                      length={form.titulo.length}
                      max={TITULO_MAX}
                    />
                  </div>

                  {/* Por ancho de la tarjeta, no de la pantalla: con la vista previa al lado la tarjeta es angosta y los dos campos de hora no entran. */}
                  <div className="grid grid-cols-1 gap-4 @min-[33rem]:grid-cols-2">
                    <div data-field>
                      <label
                        htmlFor="event-date"
                        className="text-sm font-bold text-franja-dark"
                      >
                        Fecha *
                      </label>
                      <input
                        id="event-date"
                        type="date"
                        value={form.fecha}
                        onChange={(event) =>
                          applyForm({ fecha: event.target.value })
                        }
                        className={cn(
                          fieldClassName,
                          "mt-2",
                          hasFieldError(fieldErrors, "event-date") &&
                            fieldErrorClassName,
                        )}
                        {...fieldErrorProps(fieldErrors, "event-date")}
                        disabled={formBusy}
                      />
                      <FieldError errors={fieldErrors} id="event-date" />
                    </div>
                    {form.todoElDia ? (
                      <div data-field>
                        <label
                          htmlFor="event-until"
                          className="text-sm font-bold text-franja-dark"
                        >
                          Hasta{" "}
                          <span className="font-normal text-franja-muted">
                            (opcional)
                          </span>
                        </label>
                        <input
                          id="event-until"
                          type="date"
                          min={form.fecha || undefined}
                          value={form.hasta}
                          onChange={(event) =>
                            applyForm({ hasta: event.target.value })
                          }
                          className={cn(
                            fieldClassName,
                            "mt-2",
                            hasFieldError(fieldErrors, "event-until") &&
                              fieldErrorClassName,
                          )}
                          {...fieldErrorProps(fieldErrors, "event-until")}
                          disabled={formBusy}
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
                            {...fieldErrorProps(
                              fieldErrors,
                              "event-time-start",
                            )}
                            type="time"
                            value={form.horaInicio}
                            onChange={(event) =>
                              applyForm({ horaInicio: event.target.value })
                            }
                            className={cn(
                              fieldClassName,
                              "min-w-0 flex-1",
                              hasFieldError(fieldErrors, "event-time-start") &&
                                fieldErrorClassName,
                            )}
                            disabled={formBusy}
                            aria-label="Hora de inicio"
                          />
                          <span className="text-sm text-franja-muted">a</span>
                          <input
                            id="event-time-end"
                            {...fieldErrorProps(fieldErrors, "event-time-end")}
                            type="time"
                            value={form.horaFin}
                            onChange={(event) =>
                              applyForm({ horaFin: event.target.value })
                            }
                            className={cn(
                              fieldClassName,
                              "min-w-0 flex-1",
                              hasFieldError(fieldErrors, "event-time-end") &&
                                fieldErrorClassName,
                            )}
                            disabled={formBusy}
                            aria-label="Hora de fin"
                          />
                        </div>
                        <FieldError
                          errors={fieldErrors}
                          id="event-time-start"
                        />
                        <FieldError errors={fieldErrors} id="event-time-end" />
                        <EventDurationHint
                          horaInicio={form.horaInicio}
                          horaFin={form.horaFin}
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 @min-[33rem]:grid-cols-2">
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
                            backgroundColor: categoriaEvento(form.categoria)
                              .color,
                          }}
                        />
                        <select
                          id="event-categoria"
                          value={form.categoria}
                          onChange={(event) =>
                            applyForm({ categoria: event.target.value })
                          }
                          className={fieldClassName}
                          disabled={formBusy}
                        >
                          {CATEGORIAS_EVENTO.map((categoria) => (
                            <option key={categoria.id} value={categoria.id}>
                              {categoria.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex items-end pb-1">
                      <label
                        htmlFor="event-all-day"
                        className="flex items-center gap-2 text-sm font-bold text-franja-dark"
                      >
                        <input
                          id="event-all-day"
                          type="checkbox"
                          checked={form.todoElDia}
                          onChange={(event) =>
                            applyForm({ todoElDia: event.target.checked })
                          }
                          className="h-5 w-5 accent-franja-morada"
                          disabled={formBusy}
                        />
                        Todo el día
                      </label>
                    </div>
                  </div>

                  <div data-field>
                    <label
                      htmlFor="event-place"
                      className="text-sm font-bold text-franja-dark"
                    >
                      Lugar{form.todoElDia ? "" : " *"}
                    </label>
                    <input
                      id="event-place"
                      type="text"
                      maxLength={LUGAR_MAX}
                      value={form.lugar}
                      onChange={(event) =>
                        applyForm({ lugar: event.target.value })
                      }
                      className={cn(
                        fieldClassName,
                        "mt-2",
                        hasFieldError(fieldErrors, "event-place") &&
                          fieldErrorClassName,
                      )}
                      {...fieldErrorProps(
                        fieldErrors,
                        "event-place",
                        counterIdFor(
                          "event-place-count",
                          form.lugar.length,
                          LUGAR_MAX,
                        ),
                      )}
                      disabled={formBusy}
                    />
                    <FieldError errors={fieldErrors} id="event-place" />
                    <CharacterCounter
                      id="event-place-count"
                      length={form.lugar.length}
                      max={LUGAR_MAX}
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
                          hasFieldError(fieldErrors, "event-image") &&
                            "border-franja-error focus-within:ring-franja-error",
                        )}
                      >
                        {hasImage ? "Cambiar imagen" : "Elegir imagen"}
                        <input
                          id="event-image"
                          type="file"
                          {...fieldErrorProps(fieldErrors, "event-image")}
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
                    <FieldError errors={fieldErrors} id="event-image" />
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
                      htmlFor="event-description"
                      className="text-sm font-bold text-franja-dark"
                    >
                      Descripción{form.todoElDia ? "" : " *"}
                    </label>
                    <div
                      className={cn(
                        "mt-2 overflow-hidden rounded-lg border border-franja-border focus-within:border-franja-morada",
                        hasFieldError(fieldErrors, "event-description") &&
                          "border-franja-error ring-franja-error/30 focus-within:border-franja-error focus-within:ring-2",
                      )}
                    >
                      <MarkdownToolbar
                        disabled={formBusy}
                        value={form.descripcion}
                        selectionStart={selection.start}
                        selectionEnd={selection.end}
                        onInsert={(next, start, end) => {
                          applyForm({ descripcion: next });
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
                        id="event-description"
                        rows={12}
                        value={form.descripcion}
                        onChange={(event) =>
                          applyForm({ descripcion: event.target.value })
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
                          "event-description",
                          counterIdFor(
                            "event-description-count",
                            form.descripcion.trim().length,
                            DESCRIPCION_MAX,
                          ),
                        )}
                        disabled={formBusy}
                      />
                    </div>
                    <FieldError errors={fieldErrors} id="event-description" />
                    <CharacterCounter
                      id="event-description-count"
                      length={form.descripcion.trim().length}
                      max={DESCRIPCION_MAX}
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
                  className="mt-6 flex scroll-mb-44 flex-col gap-3 sm:flex-row sm:flex-wrap"
                >
                  <button
                    type="button"
                    disabled={formBusy}
                    onClick={handlePublishClick}
                    className="inline-flex h-12 items-center justify-center rounded-lg bg-franja-morada px-5 text-sm font-bold text-white transition-colors hover:bg-franja-morada/90 disabled:opacity-50"
                  >
                    {formBusy ? "Guardando…" : "Publicar evento"}
                  </button>
                  <button
                    type="button"
                    disabled={formBusy}
                    onClick={handleSaveDraft}
                    className="inline-flex h-12 items-center justify-center rounded-lg border border-franja-border bg-white px-5 text-sm font-bold text-franja-morada transition-colors hover:bg-franja-surface disabled:opacity-50"
                  >
                    {formBusy ? "Guardando…" : "Guardar borrador"}
                  </button>
                  {!isCreate && routeEventId ? (
                    <button
                      type="button"
                      disabled={formBusy}
                      onClick={() => openDelete(routeEventId, form.titulo)}
                      className="inline-flex h-12 items-center justify-center rounded-lg border border-franja-error/40 bg-white px-5 text-sm font-bold text-franja-error transition-colors hover:bg-franja-error/5 disabled:opacity-50"
                    >
                      Eliminar
                    </button>
                  ) : null}
                </div>

                <Link
                  to="/eventos"
                  onClick={handleCancelNavigate}
                  className="mt-4 inline-block text-sm font-bold text-franja-morada"
                >
                  Cancelar y volver al listado
                </Link>
              </section>

              <EventEditorPreview
                titulo={form.titulo}
                lugar={form.lugar}
                fecha={form.fecha}
                horaInicio={form.todoElDia ? "" : form.horaInicio}
                horaFin={form.todoElDia ? "" : form.horaFin}
                descripcion={form.descripcion}
                imagenUrl={imagePreviewUrl}
              />
            </div>
          </>
        ) : null}
      </main>

      {confirmOpen ? (
        <PublishConfirmOverlay
          busy={formBusy}
          title="¿PUBLICAMOS ESTA ACTIVIDAD?"
          message="Va a quedar visible para toda la comunidad. Revisá el título, la imagen y la fecha antes de continuar."
          onCancel={() => setUiState(null)}
          onConfirm={() => void handlePublishConfirm()}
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
