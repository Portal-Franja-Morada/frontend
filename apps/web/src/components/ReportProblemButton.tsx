import { ReportProblem } from "@franja/ui/components/report-problem";
import { useLocation } from "react-router-dom";
import { submitFeedback } from "../lib/feedback-api";
import { isStudentNavActive, studentNavItems } from "../lib/student-nav";

/** Link "Reportar un problema" para la fila de utilidades del pie (sobre bordó). */
export function ReportProblemButton() {
  const { pathname } = useLocation();
  const pageUrl = pathname || "/";
  const pageLabel = studentNavItems.find((item) =>
    isStudentNavActive(pathname, item.to),
  )?.label;

  return (
    <ReportProblem
      pageUrl={pageUrl}
      pageLabel={pageLabel}
      onSubmit={async (mensaje) => {
        await submitFeedback({ app: "web", mensaje, url: pageUrl });
      }}
      triggerClassName="text-white hover:text-white/80 focus-visible:outline-white"
    />
  );
}
