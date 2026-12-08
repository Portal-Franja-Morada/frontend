import { buttonVariants } from "@franja/ui/components/button";
import { cn } from "@franja/ui/lib/utils";
import { getLandingSiteUrl } from "../lib/constants";
import { landingNavLinks } from "../lib/site-nav";

type AdminHeaderProps = {
  /** En la pantalla de login del admin no hace falta otro CTA de ingreso. */
  hideLoginButton?: boolean;
};

export function AdminHeader({ hideLoginButton = false }: AdminHeaderProps) {
  const landingUrl = getLandingSiteUrl();
  const navLinks = landingNavLinks();

  return (
    <header className="border-b border-franja-border bg-white px-5 py-5.5 lg:px-20 lg:py-[22px]">
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-6">
        <a
          href={`${landingUrl}/`}
          className="shrink-0 justify-self-start"
          aria-label="Franja Morada · Económicas"
        >
          <img
            src="/logo.png"
            alt="Franja Morada · Económicas"
            className="h-8 w-auto"
            width={220}
            height={32}
          />
        </a>

        <nav
          className="hidden items-center justify-center gap-7.5 justify-self-center lg:flex"
          aria-label="Navegación principal"
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-bold text-franja-dark hover:text-franja-morada"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="justify-self-end">
          {hideLoginButton ? null : (
            <a
              href={`${landingUrl}/ingresar`}
              className={cn(
                buttonVariants({ variant: "default" }),
                "hidden h-11 rounded-lg bg-franja-morada px-5 text-sm font-bold text-white hover:bg-franja-morada/90 lg:inline-flex",
              )}
            >
              Ingresar
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
