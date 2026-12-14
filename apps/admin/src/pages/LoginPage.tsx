import { Button } from "@franja/ui/components/button";
import { authBusyMessageIfApplicable } from "@franja/ui/lib/api-error-messages";
import { cn } from "@franja/ui/lib/utils";
import { type FormEvent, useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminFooter } from "../components/AdminFooter";
import { AdminHeader } from "../components/AdminHeader";
import { useAuth } from "../hooks/use-auth";
import {
  NOT_ADMIN_MESSAGE,
  StudentPortalRedirectError,
} from "../lib/auth-redirect";
import { ApiError, isNetworkError } from "../lib/api";
import { authInputClassName } from "../lib/auth-form";
import { getLandingSiteUrl } from "../lib/constants";
import {
  ADMIN_LOGIN_ACCOUNT_LABEL,
  ADMIN_LOGIN_INTRO,
} from "../lib/login-copy";

type LoginErrorKind = "credentials" | "network" | "admin" | "config";

function resolveErrorKind(error: unknown): {
  kind: LoginErrorKind;
  message: string;
} {
  if (error instanceof StudentPortalRedirectError) {
    return {
      kind: "admin",
      message: error.message,
    };
  }

  if (error instanceof Error && error.name === "NotAdminError") {
    return {
      kind: "admin",
      message: NOT_ADMIN_MESSAGE,
    };
  }

  if (error instanceof ApiError) {
    const authBusy = authBusyMessageIfApplicable(error);
    if (authBusy) {
      return { kind: "network", message: authBusy };
    }
    if (error.status === 401) {
      return { kind: "credentials", message: "Credenciales inválidas." };
    }
    if (error.status === 429) {
      return {
        kind: "credentials",
        message: "Demasiados intentos. Probá de nuevo más tarde.",
      };
    }
    return { kind: "network", message: error.message };
  }

  if (error instanceof Error && error.message.includes("VITE_API_URL")) {
    return {
      kind: "config",
      message: "La API no está configurada en este entorno.",
    };
  }

  if (isNetworkError(error)) {
    return {
      kind: "network",
      message: "No pudimos conectar con el servidor. Verificá tu conexión.",
    };
  }

  return {
    kind: "network",
    message: "Ocurrió un error inesperado. Intentá de nuevo.",
  };
}

const STUDENT_PORTAL_REDIRECT_DELAY_MS = 2_000;

export function LoginPage() {
  const formId = useId();
  const emailId = `${formId}-email`;
  const passwordId = `${formId}-password`;
  const navigate = useNavigate();
  const { login } = useAuth();
  const landingUrl = getLandingSiteUrl();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<LoginErrorKind | null>(null);
  const [studentPortalRedirectUrl, setStudentPortalRedirectUrl] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (!studentPortalRedirectUrl) {
      return;
    }

    const timeout = window.setTimeout(() => {
      window.location.assign(studentPortalRedirectUrl);
    }, STUDENT_PORTAL_REDIRECT_DELAY_MS);

    return () => window.clearTimeout(timeout);
  }, [studentPortalRedirectUrl]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setErrorKind(null);
    setStudentPortalRedirectUrl(null);
    setLoading(true);

    try {
      await login(email.trim().toLowerCase(), password);
      navigate("/", { replace: true });
    } catch (caught) {
      const resolved = resolveErrorKind(caught);
      setError(resolved.message);
      setErrorKind(resolved.kind);
      if (caught instanceof StudentPortalRedirectError) {
        setStudentPortalRedirectUrl(caught.redirectUrl);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <AdminHeader hideLoginButton />

      <section className="bg-franja-morada px-5 py-14 text-white lg:px-20 lg:py-16">
        <div className="mx-auto w-full max-w-[1280px]">
          <p className="text-[13px] text-white/90">Inicio / Ingresar</p>
          <h1 className="mt-3 text-[26px] font-bold leading-tight lg:text-[36px]">
            INGRESÁ A TU CUENTA.
          </h1>
        </div>
      </section>

      <section className="bg-franja-surface px-5 py-10 lg:px-20 lg:py-14">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 lg:flex-row lg:items-start lg:gap-8">
          <div className="w-full rounded-xl bg-white p-6 shadow-sm lg:max-w-[560px] lg:p-10">
            <p className="text-xs font-bold uppercase tracking-wide text-franja-morada">
              {ADMIN_LOGIN_ACCOUNT_LABEL}
            </p>
            <h2 className="mt-3 text-[26px] font-bold text-franja-dark">
              ¡Qué bueno verte de nuevo!
            </h2>
            <p className="mt-2 text-base text-franja-muted">
              {ADMIN_LOGIN_INTRO}
            </p>

            <form
              className="mt-8 space-y-5"
              onSubmit={(e) => void handleSubmit(e)}
            >
              <div className="space-y-2">
                <label
                  htmlFor={emailId}
                  className="text-sm font-bold text-franja-dark"
                >
                  Email
                </label>
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nombre@email.com"
                  className={authInputClassName}
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor={passwordId}
                    className="text-sm font-bold text-franja-dark"
                  >
                    Contraseña
                  </label>
                  <button
                    type="button"
                    className="text-[13px] text-franja-morada"
                    onClick={() => setShowPassword((value) => !value)}
                    disabled={loading}
                  >
                    {showPassword ? "Ocultar" : "Mostrar"}
                  </button>
                </div>
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Tu contraseña"
                  className={authInputClassName}
                  disabled={loading}
                />
              </div>

              <p className="text-[13px] text-franja-morada">
                ¿Olvidaste tu contraseña?
              </p>

              {error ? (
                <div
                  role="alert"
                  className="space-y-3 rounded-lg border border-franja-error/30 bg-franja-rose px-4 py-3 text-sm text-franja-error"
                >
                  <p>{error}</p>
                  {errorKind === "admin" && !studentPortalRedirectUrl ? (
                    <a
                      href={landingUrl}
                      className="inline-flex font-bold text-franja-morada"
                    >
                      Ir al inicio
                    </a>
                  ) : null}
                </div>
              ) : null}

              <Button
                type="submit"
                disabled={loading || studentPortalRedirectUrl !== null}
                className={cn(
                  "h-12 w-full rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90",
                )}
              >
                {loading ? "Ingresando…" : "Ingresar"}
              </Button>
            </form>

            <div className="mt-6 flex items-center gap-4">
              <span
                className="h-px flex-1 bg-franja-border"
                aria-hidden="true"
              />
              <span className="text-[13px] text-franja-muted">o</span>
              <span
                className="h-px flex-1 bg-franja-border"
                aria-hidden="true"
              />
            </div>

            <p className="mt-6 text-center text-[13px] text-franja-muted">
              ¿Todavía no tenés cuenta?
            </p>
            <a
              href={`${landingUrl}/registro`}
              className="mt-3 flex h-[50px] w-full items-center justify-center rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada"
            >
              Crear cuenta
            </a>
          </div>

          <aside className="w-full rounded-2xl bg-white p-6 lg:max-w-[400px] lg:p-8">
            <h3 className="text-xl font-bold leading-snug text-franja-morada">
              GESTIÓN DEL
              <br />
              CENTRO DE ESTUDIANTES.
            </h3>
            <p className="mt-4 text-base text-franja-dark">
              Desde acá publicás novedades y eventos, revisás verificaciones y
              administrás el contenido del portal.
            </p>
            <p className="mt-4 text-[13px] text-franja-muted">
              Acceso solo para el equipo autorizado del centro.
            </p>
          </aside>
        </div>
      </section>

      <AdminFooter />
    </div>
  );
}
