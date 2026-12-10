import { EmptyState } from "@franja/ui/components/empty-state";
import { ErrorState } from "@franja/ui/components/error-state";
import { LoadingState } from "@franja/ui/components/loading-state";
import { AdminLayout } from "../components/AdminLayout";
import { AdminActionDialog } from "../components/AdminActionDialog";
import { AgregarAdminDialog } from "../components/AgregarAdminDialog";
import { ContentActionToast } from "../components/ContentActionToast";
import { useAdminAdminsPage } from "../hooks/use-admin-admins-page";
import { adminNombreCompleto } from "../lib/admin-display";

const thClass =
  "px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-franja-muted";

const actionClass =
  "text-sm font-bold text-franja-error disabled:cursor-not-allowed disabled:opacity-40";

export function AdministradoresPage() {
  const vm = useAdminAdminsPage();

  return (
    <AdminLayout>
      <main className="flex flex-1 flex-col gap-8 px-5 py-8 lg:px-10 lg:py-10">
        <nav aria-label="Recorrido" className="text-[13px] text-franja-muted">
          Administración / Administradores
        </nav>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-[26px] font-bold text-franja-dark lg:text-[36px]">
              ADMINISTRADORES
            </h1>
            <p className="mt-2 text-base text-franja-muted">
              Gestioná quién puede usar el panel del centro de estudiantes.
            </p>
          </div>
          <button
            type="button"
            onClick={vm.openAdd}
            className="inline-flex h-12 shrink-0 items-center justify-center rounded-lg bg-franja-morada px-5 text-sm font-bold text-white transition-colors hover:bg-franja-morada/90"
          >
            + Agregar admin
          </button>
        </div>

        {vm.dataState === "cargando" ? <LoadingState /> : null}
        {vm.dataState === "error" ? <ErrorState onRetry={vm.retry} /> : null}
        {vm.dataState === "vacio" ? (
          <EmptyState
            title="No hay administradores del centro"
            message="Promové una cuenta con el botón Agregar admin."
          />
        ) : null}

        {vm.dataState === "ok" ? (
          <div className="overflow-x-auto rounded-xl border border-franja-border bg-white">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-franja-border">
                  <th scope="col" className={thClass}>
                    Nombre
                  </th>
                  <th scope="col" className={thClass}>
                    Email
                  </th>
                  <th scope="col" className={thClass}>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {vm.items.map((admin) => (
                  <tr
                    key={admin.id}
                    className="border-b border-franja-border last:border-b-0"
                  >
                    <td className="px-4 py-4 font-bold text-franja-dark">
                      {adminNombreCompleto(admin.nombre, admin.apellido)}
                    </td>
                    <td className="px-4 py-4 font-bold text-franja-dark">
                      {admin.email}
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        className={actionClass}
                        disabled={vm.removing}
                        onClick={() => vm.openRemove(admin)}
                      >
                        Quitar admin
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </main>

      {vm.removeOpen ? (
        <AdminActionDialog
          title={`¿Quitar permisos de administración a ${vm.removeEmail}?`}
          description="La persona vuelve a ser estudiante y pierde acceso al panel de administración."
          confirmLabel="Quitar admin"
          confirmBusyLabel="Quitando…"
          busy={vm.removing}
          error={vm.dialogError}
          variant="danger"
          onConfirm={() => void vm.confirmRemove()}
          onCancel={vm.closeRemove}
        />
      ) : null}

      <AgregarAdminDialog
        open={vm.addOpen}
        query={vm.addQuery}
        results={vm.searchResults}
        selectedUserId={vm.selectedUserId}
        searching={vm.searching}
        promoting={vm.promoting}
        searched={vm.addSearched}
        error={vm.addError}
        fieldError={vm.addFieldError}
        onQueryChange={vm.setAddQuery}
        onSelect={vm.setSelectedUserId}
        onSearch={() => void vm.runSearch()}
        onConfirm={() => void vm.confirmAdd()}
        onCancel={vm.closeAdd}
      />

      {vm.toast ? (
        <ContentActionToast message={vm.toast} onDismiss={vm.dismissToast} />
      ) : null}
    </AdminLayout>
  );
}
