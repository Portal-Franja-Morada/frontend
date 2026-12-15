import { buttonVariants } from "@franja/ui/components/button";
import { cn } from "@franja/ui/lib/utils";
import { Footer } from "./Footer";
import { GoldCorner } from "./GoldCorner";
import { Header } from "./Header";

export function NotFoundPage({ currentPath }: { currentPath?: string }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header currentPath={currentPath} />
      <main className="flex-1">
        <div className="bg-franja-morada px-5 py-6 lg:px-20 lg:py-16">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
            <h1 className="text-[26px] leading-[34px] font-bold text-white lg:text-[36px] lg:leading-[44px]">
              404. PÁGINA NO ENCONTRADA.
            </h1>
            <GoldCorner />
          </div>
        </div>

        <div className="bg-franja-surface px-5 py-8 lg:px-20 lg:py-14">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
            <p className="text-card-title font-bold text-franja-dark">
              El enlace puede estar mal escrito o el contenido cambió de lugar.
            </p>

            <p className="max-w-[680px] text-base text-franja-muted">
              Desde el inicio llegás a las novedades, los eventos, los planes de
              estudio y tu cuenta.
            </p>

            <a
              href="/"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-12 w-fit rounded-lg bg-franja-morada px-5.5 text-sm font-bold text-white hover:bg-franja-morada/90",
              )}
            >
              Volver al inicio
            </a>

            <p className="text-[13px] text-franja-muted">
              ¿Buscabas algo puntual?{" "}
              <a
                href="/novedades"
                className="font-bold text-franja-morada transition-opacity hover:opacity-80"
              >
                Novedades
              </a>
              {" · "}
              <a
                href="/eventos"
                className="font-bold text-franja-morada transition-opacity hover:opacity-80"
              >
                Eventos
              </a>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
