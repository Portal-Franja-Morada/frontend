import {
  type MouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AUTH_VIEWS,
  type AuthView,
  buildAuthUrl,
  viewFromPathname,
} from "../lib/auth-view";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { LoginForm, LoginInfo } from "./LoginPage";
import { RegisterForm, RegisterInfo } from "./RegisterPage";
import "../styles/auth-card.css";

const MOBILE_QUERY = "(max-width: 720px)";

/** Ruta que no coincide con ningún ítem del menú: en acceso no se marca ninguno. */
const NO_ACTIVE_NAV_PATH = "/acceso";

type AuthPageProps = {
  initialView: AuthView;
};

/**
 * Login y registro dentro de una sola tarjeta con transición de cortina.
 * /ingresar y /registro siguen siendo URLs reales: cada una abre la tarjeta
 * en su vista, y el cambio entre ellas usa history.pushState sin recargar.
 * En mobile (hasta 720px) el link navega normal, un formulario por vez.
 */
export function AuthPage({ initialView }: AuthPageProps) {
  const [view, setView] = useState<AuthView>(initialView);
  const [announcement, setAnnouncement] = useState("");
  const loginPanelRef = useRef<HTMLDivElement>(null);
  const registerPanelRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(false);

  const goTo = useCallback((next: AuthView, push: boolean) => {
    if (push) {
      window.history.pushState(
        null,
        "",
        buildAuthUrl(next, window.location.search),
      );
    }
    pendingFocus.current = true;
    setView(next);
  }, []);

  const handleSwitch = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      // Respeta ctrl/cmd/shift/clic medio (abrir en pestaña nueva) y mobile.
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        window.matchMedia(MOBILE_QUERY).matches
      ) {
        return;
      }
      event.preventDefault();
      goTo(view === "login" ? "register" : "login", true);
    },
    [goTo, view],
  );

  // Botón Atrás / Adelante del navegador.
  useEffect(() => {
    const onPopState = () => {
      const next = viewFromPathname(window.location.pathname);
      if (next) {
        goTo(next, false);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [goTo]);

  // Tras cambiar de vista: título, aviso para lectores de pantalla y foco al
  // primer campo del panel que entra (ya sin `inert`).
  useEffect(() => {
    document.title = AUTH_VIEWS[view].documentTitle;
    if (!pendingFocus.current) {
      return;
    }
    pendingFocus.current = false;
    setAnnouncement(AUTH_VIEWS[view].announcement);

    const panel =
      view === "login" ? loginPanelRef.current : registerPanelRef.current;
    panel
      ?.querySelector<HTMLElement>(
        "input:not([type='checkbox']):not(:disabled)",
      )
      ?.focus({ preventScroll: true });
  }, [view]);

  const copy = AUTH_VIEWS[view];
  const isRegister = view === "register";

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header currentPath={NO_ACTIVE_NAV_PATH} />

      <section className="bg-franja-morada px-5 py-14 text-white lg:px-20 lg:py-16">
        <div className="mx-auto w-full max-w-[1280px]">
          <h1 className="text-[26px] font-bold leading-tight min-[721px]:text-[36px]">
            {copy.heading}
          </h1>
        </div>
      </section>

      <section className="bg-franja-surface px-5 py-10 lg:px-20 lg:py-14">
        <div className="mx-auto w-full max-w-[960px]">
          <div
            className={`auth-card${isRegister ? " is-register" : ""}`}
            data-view={view}
          >
            <span className="auth-card__shape auth-card__shape--color" />
            <span className="auth-card__shape auth-card__shape--light" />

            <div
              ref={loginPanelRef}
              className="auth-card__panel auth-card__form auth-card__form--login"
              data-visible={!isRegister}
              inert={isRegister}
            >
              <LoginForm
                devActive={initialView === "login"}
                onSwitch={handleSwitch}
              />
            </div>

            <div
              ref={registerPanelRef}
              className="auth-card__panel auth-card__form auth-card__form--register"
              data-visible={isRegister}
              inert={!isRegister}
            >
              <RegisterForm
                devActive={initialView === "register"}
                onSwitch={handleSwitch}
              />
            </div>

            <div
              className="auth-card__panel auth-card__info auth-card__info--login"
              data-visible={!isRegister}
              aria-hidden={isRegister}
            >
              <LoginInfo />
            </div>

            <div
              className="auth-card__panel auth-card__info auth-card__info--register"
              data-visible={isRegister}
              aria-hidden={!isRegister}
            >
              <RegisterInfo />
            </div>
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {announcement}
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
