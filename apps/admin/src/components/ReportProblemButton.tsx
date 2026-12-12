import { ReportProblem } from "@franja/ui/components/report-problem";
import { useLocation } from "react-router-dom";
import { adminNavItems, isAdminNavActive } from "../lib/admin-nav";
import { submitFeedback } from "../lib/feedback-api";

/** Link "Reportar un problema" para la fila de utilidades del pie del panel. */
export function ReportProblemButton() {
  const { pathname } = useLocation();
  const pageUrl = pathname || "/";
  const pageLabel = adminNavItems.find((item) =>
    isAdminNavActive(pathname, item.to),
  )?.label;

  return (
    <ReportProblem
      pageUrl={pageUrl}
      pageLabel={pageLabel}
      onSubmit={async (mensaje) => {
        await submitFeedback({ app: "admin", mensaje, url: pageUrl });
      }}
      triggerClassName="text-franja-muted hover:text-franja-morada focus-visible:outline-franja-morada"
    />
  );
}
