import {
  FRANJA_INSTAGRAM_ARIA_LABEL,
  FRANJA_INSTAGRAM_URL,
  footerInstagramLinkClass,
} from "@franja/ui/lib/social-urls";
import type { ReactNode } from "react";

type StudentFooterProps = {
  /** Link para reportar un problema, en la fila de utilidades. */
  reportProblem?: ReactNode;
};

export function StudentFooter({ reportProblem }: StudentFooterProps) {
  return (
    <footer className="bg-franja-morada px-5 py-8 text-white lg:px-8">
      <div className="flex w-full flex-col gap-5">
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-9">
          <div className="shrink-0">
            <img
              src="/logo-footer.png"
              alt="Franja Morada · Económicas"
              className="h-7 w-auto"
              width={210}
              height={27}
            />
          </div>
          <div className="flex flex-col gap-2 lg:flex-1">
            <p className="text-sm font-bold">CERCA TUYO, EN CADA PASO.</p>
            <p className="text-[13px] leading-relaxed text-white">
              Centro de estudiantes · Ciencias Económicas, UNNE
              <br />
              Resistencia, Chaco, Argentina.
            </p>
          </div>
          <div className="flex flex-col gap-2 lg:flex-1">
            <a
              href={FRANJA_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={FRANJA_INSTAGRAM_ARIA_LABEL}
              className={footerInstagramLinkClass}
            >
              Instagram ↗
            </a>
            <span className="text-[13px]">
              Contactá al centro de estudiantes
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-[13px] text-white lg:flex-row lg:items-center lg:gap-6">
          <span>Términos y Condiciones</span>
          <span>Política de Privacidad</span>
          {reportProblem}
        </div>
        <p className="text-[13px] text-white">
          Transparencia, cercanía, trabajo y reformismo.
        </p>
      </div>
    </footer>
  );
}
