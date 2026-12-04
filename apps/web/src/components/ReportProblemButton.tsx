import type { ReactNode } from "react";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { ReportProblemDialog } from "./ReportProblemDialog";

export function ReportProblemButton() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const pageUrl = location.pathname || "/";

  return (
    <>
      <ReportProblemBar>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-sm font-bold text-franja-morada hover:underline"
        >
          Reportar un problema
        </button>
      </ReportProblemBar>
      <ReportProblemDialog
        open={open}
        pageUrl={pageUrl}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

function ReportProblemBar({ children }: { children: ReactNode }) {
  return (
    <div className="border-t border-franja-border bg-white px-5 py-3 text-center lg:px-8">
      {children}
    </div>
  );
}
