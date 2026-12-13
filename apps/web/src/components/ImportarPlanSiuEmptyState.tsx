import { Link } from "react-router-dom";

export const IMPORTAR_PLAN_SIU_CTA = "Importar mi plan del SIU";

export const SIN_CARRERAS_TITLE = "No tenés carreras cargadas";

export const SIN_CARRERAS_DESCRIPTION =
  "Importá el PDF de tu plan del SIU para ver tu historial, el mapa curricular y el simulador.";

type ImportarPlanSiuEmptyStateProps = {
  title?: string;
  description?: string;
  children?: React.ReactNode;
};

export function ImportarPlanSiuEmptyState({
  title = SIN_CARRERAS_TITLE,
  description = SIN_CARRERAS_DESCRIPTION,
  children,
}: ImportarPlanSiuEmptyStateProps) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm lg:p-8">
      <h2 className="text-xl font-bold text-franja-dark">{title}</h2>
      <p className="mt-2 text-base text-franja-muted">{description}</p>
      {children}
      <Link
        to="/importar-siu"
        className="mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-franja-morada px-6 text-sm font-bold text-white"
      >
        {IMPORTAR_PLAN_SIU_CTA}
      </Link>
    </div>
  );
}
