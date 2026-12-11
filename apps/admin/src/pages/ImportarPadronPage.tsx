import { cn } from "@franja/ui/lib/utils";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AdminLayout } from "../components/AdminLayout";
import { useAdminPadronImportPage } from "../hooks/use-admin-padron-import-page";
import { focusField } from "../lib/form-validation";
import type {
  PadronImportFilaReport,
  PadronImportResult,
} from "../types/padron";

const ACCEPT = ".csv,.xlsx";
const FILAS_POR_PAGINA = 20;

export function ImportarPadronPage() {
  const vm = useAdminPadronImportPage();

  return (
    <AdminLayout>
      <main className="flex flex-1 flex-col gap-8 px-5 py-8 lg:px-10 lg:py-10">
        <nav aria-label="Recorrido" className="text-[13px] text-franja-muted">
          Administración / Importar padrón
        </nav>

        <div>
          <h1 className="text-[26px] font-bold text-franja-dark lg:text-[36px]">
            IMPORTAR PADRÓN
          </h1>
          <p className="mt-2 text-base text-franja-muted">
            Subí la planilla de alumnos regulares para verificar a los alumnos
            automáticamente.
          </p>
        </div>

        <FormatHelp />

        {vm.result ? (
          <ImportResultCard
            fileName={vm.file?.name ?? "planilla"}
            result={vm.result}
          />
        ) : null}

        <section className="rounded-xl border border-franja-border bg-white p-6 lg:p-8">
          <div
            className={cn(
              "rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
              vm.dragOver
                ? "border-franja-morada bg-franja-surface"
                : "border-franja-border",
            )}
            onDragEnter={(event) => {
              event.preventDefault();
              vm.setDragOver(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              vm.setDragOver(true);
            }}
            onDragLeave={() => vm.setDragOver(false)}
            onDrop={(event) => {
              event.preventDefault();
              vm.setDragOver(false);
              vm.pickFile(event.dataTransfer.files[0] ?? null);
            }}
          >
            <p className="text-base font-bold text-franja-dark">
              Arrastrá la planilla acá
            </p>
            <p className="mt-2 text-sm text-franja-muted">
              o elegila desde tu computadora
            </p>
            <button
              type="button"
              onClick={vm.openPicker}
              disabled={vm.importing}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-lg border border-franja-border bg-white px-5 text-sm font-bold text-franja-morada disabled:opacity-50"
            >
              Elegir archivo
            </button>
            <input
              ref={vm.inputRef}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              onChange={(event) => vm.onInputChange(event.target.files)}
            />
          </div>

          {vm.file ? (
            <div className="mt-4 rounded-lg border border-franja-border p-4">
              <p className="text-sm font-bold text-franja-dark">
                {vm.fileLabel}
              </p>
              {vm.fileError ? (
                <p
                  className="mt-1 text-sm font-bold text-franja-error"
                  role="alert"
                >
                  {vm.fileError}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="mt-4 text-sm text-franja-muted">
              Elegí un archivo para importar.
            </p>
          )}

          {vm.importError ? (
            <p className="mt-4 text-sm text-franja-error" role="alert">
              {vm.importError}
            </p>
          ) : null}

          <button
            type="button"
            disabled={!vm.canImport}
            onClick={() => void vm.importFile()}
            className="mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-franja-morada px-6 text-sm font-bold text-white disabled:opacity-50"
          >
            {vm.importing ? "Importando…" : "Importar"}
          </button>

          {/* Región viva aparte del botón: así el cambio de etiqueta no se
              reanuncia y el aviso se lee una sola vez, junto a donde se mira. */}
          <div role="status" aria-live="polite">
            {vm.importing ? (
              <p className="mt-3 text-sm text-franja-muted">
                Puede tardar unos segundos con planillas grandes. No cierres
                esta pestaña.
              </p>
            ) : null}
          </div>
        </section>
      </main>
    </AdminLayout>
  );
}

function FormatHelp() {
  return (
    <section className="rounded-xl border border-franja-border bg-white p-6 lg:p-8">
      <h2 className="text-lg font-bold text-franja-dark">
        Formato de la planilla
      </h2>
      <p className="mt-2 text-base text-franja-muted">
        CSV o Excel (.xlsx), hasta 5 MB. Una fila por alumno, con estas
        columnas:
      </p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-franja-muted">
        <li>
          <strong className="font-bold text-franja-dark">DNI</strong>
        </li>
        <li>
          <strong className="font-bold text-franja-dark">
            Apellido y nombre
          </strong>{" "}
          — una sola columna, separados por coma (ej.{" "}
          <span className="whitespace-nowrap">Pérez García, Juan Martín</span>)
        </li>
        <li>
          <strong className="font-bold text-franja-dark">Carrera</strong>
        </li>
        <li>
          <strong className="font-bold text-franja-dark">CECE</strong> —{" "}
          <span className="whitespace-nowrap">SI</span> o vacío
        </li>
        <li>
          <strong className="font-bold text-franja-dark">Consejo</strong> —{" "}
          Elector, Elegible o vacío
        </li>
      </ul>
      <p className="mt-4 text-sm text-franja-muted">
        El formato anterior con columnas{" "}
        <span className="whitespace-nowrap">apellido</span> y{" "}
        <span className="whitespace-nowrap">nombre</span> por separado sigue
        aceptándose.
      </p>
      <a
        href="/planilla-padron-ejemplo.xlsx"
        download="planilla-padron-ejemplo.xlsx"
        className="mt-6 inline-flex text-sm font-bold text-franja-morada"
      >
        Descargar planilla de ejemplo (.xlsx)
      </a>
    </section>
  );
}

function ImportResultCard({
  fileName,
  result,
}: {
  fileName: string;
  result: PadronImportResult;
}) {
  // El resultado aparece arriba del botón: llevar la vista y el foco.
  useEffect(() => {
    focusField("import-result", "start");
  }, [result]);

  return (
    <section
      id="import-result"
      tabIndex={-1}
      aria-labelledby="import-result-title"
      className="rounded-xl border border-franja-border bg-white p-6 outline-none focus:ring-2 focus:ring-franja-morada lg:p-8"
    >
      <p
        id="import-result-title"
        className="text-xs font-bold uppercase tracking-wide text-[#246448]"
      >
        ✓ Importamos {fileName}.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="nuevos" value={result.insertados} />
        <Stat label="actualizados" value={result.actualizados} />
        <Stat
          label="alumnos verificados automáticamente"
          value={result.reverificados}
        />
        <Stat label="diferencias de nombre" value={result.diferencias} />
      </div>

      {result.diferencias > 0 ? (
        <p className="mt-6 text-base text-franja-dark">
          Hay nombres que no coinciden con el padrón{" "}
          <Link
            to="/pendientes?tab=diferencias"
            className="font-bold text-franja-morada"
          >
            Ver en Pendientes
          </Link>
        </p>
      ) : null}

      {result.errores.length > 0 ? (
        <FilaReporteTable
          titulo="Filas rechazadas"
          descripcion={`${result.errores.length} fila(s) no se importaron.`}
          filas={result.errores}
          tono="error"
        />
      ) : null}

      {result.warnings.length > 0 ? (
        <FilaReporteTable
          titulo="Advertencias"
          descripcion={`${result.warnings.length} fila(s) importadas con observaciones.`}
          filas={result.warnings}
          tono="warning"
        />
      ) : null}
    </section>
  );
}

function FilaReporteTable({
  titulo,
  descripcion,
  filas,
  tono,
}: {
  titulo: string;
  descripcion: string;
  filas: PadronImportFilaReport[];
  tono: "error" | "warning";
}) {
  const [pagina, setPagina] = useState(0);
  const totalPaginas = Math.max(1, Math.ceil(filas.length / FILAS_POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas - 1);
  const visibles = filas.slice(
    paginaActual * FILAS_POR_PAGINA,
    (paginaActual + 1) * FILAS_POR_PAGINA,
  );

  const borde =
    tono === "error" ? "border-franja-error/30" : "border-amber-500/40";
  const tituloClass = tono === "error" ? "text-franja-error" : "text-amber-800";

  return (
    <div className={cn("mt-8 rounded-lg border p-4", borde)}>
      <h3 className={cn("text-sm font-bold", tituloClass)}>{titulo}</h3>
      <p className="mt-1 text-sm text-franja-muted">{descripcion}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-franja-border">
              <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-franja-muted">
                N.° de fila
              </th>
              <th className="px-3 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-franja-muted">
                Motivo
              </th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((row) => (
              <tr
                key={`${row.fila}-${row.motivo}`}
                className="border-b border-franja-border last:border-0"
              >
                <td className="px-3 py-3 text-franja-dark">{row.fila}</td>
                <td className="px-3 py-3 text-franja-muted">{row.motivo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPaginas > 1 ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-franja-muted">
          <span>
            Página {paginaActual + 1} de {totalPaginas}
          </span>
          <button
            type="button"
            disabled={paginaActual === 0}
            onClick={() => setPagina((p) => p - 1)}
            className="font-bold text-franja-morada disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            type="button"
            disabled={paginaActual >= totalPaginas - 1}
            onClick={() => setPagina((p) => p + 1)}
            className="font-bold text-franja-morada disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-franja-border p-4">
      <p className="text-3xl font-bold text-franja-dark">{value}</p>
      <p className="mt-1 text-sm text-franja-muted">{label}</p>
    </div>
  );
}
