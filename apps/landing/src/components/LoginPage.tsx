import { Button } from "@franja/ui/components/button";
import { authBusyMessageIfApplicable } from "@franja/ui/lib/api-error-messages";
import { cn } from "@franja/ui/lib/utils";
import { type FormEvent, type MouseEvent, useId, useState } from "react";
import { ApiError, isNetworkError, login } from "../lib/auth-api";
import { authInputClassName } from "../lib/auth-form";
import { resolvePostLoginUrl } from "../lib/login-redirect";
import { readLoginDevState } from "../lib/login-dev-state";

function PasswordToggle({
  visible,
  onToggle,
  disabled,
}: {
  visible: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="text-[13px] text-franja-morada"
      onClick={onToggle}
      disabled={disabled}
    >
      {visible ? "Ocultar" : "Mostrar"}
    </button>
  );
}

function resolveErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const authBusy = authBusyMessageIfApplicable(error);
    if (authBusy) {
      return authBusy;
    }
    if (error.status === 401) {
      return "Credenciales inválidas.";
    }
    if (error.status === 429) {
      return "Demasiados intentos. Probá de nuevo más tarde.";
    }
    return error.message;
  }
  if (error instanceof Error && error.message.includes("PUBLIC_API_URL")) {
    return "La API no está configurada en este entorno.";
  }
  if (isNetworkError(error)) {
    return "No pudimos conectar con el servidor. Verificá tu conexión.";
  }
  return "No pudimos iniciar sesión. Probá de nuevo.";
}

function devErrorMessage(
  devState: ReturnType<typeof readLoginDevState>,
): string | null {
  if (devState === "credenciales") return "Credenciales inválidas.";
  if (devState === "429") {
    return "Demasiados intentos. Probá de nuevo más tarde.";
  }
  if (devState === "red") {
    return "No pudimos conectar con el servidor. Verificá tu conexión.";
  }
  if (devState === "error") {
    return "No pudimos iniciar sesión. Probá de nuevo.";
  }
  return null;
}

type LoginFormProps = {
  /** Solo la vista que abrió la página lee los estados `?estado=` de DEV. */
  devActive: boolean;
  onSwitch: (event: MouseEvent<HTMLAnchorElement>) => void;
};

export function LoginForm({ devActive, onSwitch }: LoginFormProps) {
  const formId = useId();
  const emailId = `${formId}-email`;
  const passwordId = `${formId}-password`;

  const [devState] = useState(() =>
    devActive && import.meta.env.DEV ? readLoginDevState() : null,
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(devState === "cargando");
  const [error, setError] = useState<string | null>(devErrorMessage(devState));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    if (devState && devState !== "cargando") {
      setLoading(false);
      return;
    }

    if (devState === "cargando") {
      window.setTimeout(() => setLoading(false), 1200);
      return;
    }

    try {
      const me = await login(email, password);
      window.location.assign(resolvePostLoginUrl(me));
    } catch (caught) {
      setError(resolveErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <p className="text-xs font-bold uppercase tracking-wide text-franja-morada">
        INGRESAR
      </p>
      <h2 className="mt-3 text-[26px] font-bold text-franja-dark">
        Tu cuenta del portal
      </h2>
      <p className="mt-2 text-base text-franja-muted">
        Usá el email y la contraseña con los que te registraste.
      </p>

      <form
        className="mt-8 space-y-5"
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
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
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((value) => !value)}
              disabled={loading}
            />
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

        <a
          href="/recuperar-contrasena"
          className="inline-block text-[13px] font-bold text-franja-morada"
        >
          ¿Olvidaste tu contraseña?
        </a>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-franja-error/30 bg-franja-rose px-4 py-3 text-sm text-franja-error"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          disabled={loading}
          className={cn(
            "auth-card__submit h-12 w-full rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90",
          )}
        >
          {loading ? "Ingresando…" : "Ingresar"}
        </Button>
      </form>

      <div className="mt-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-franja-border" aria-hidden="true" />
        <span className="text-[13px] text-franja-muted">o</span>
        <span className="h-px flex-1 bg-franja-border" aria-hidden="true" />
      </div>

      <p className="mt-6 text-center text-[13px] text-franja-muted">
        ¿Todavía no tenés cuenta?
      </p>
      <a
        href="/registro"
        onClick={onSwitch}
        className="mt-3 flex h-[50px] w-full items-center justify-center rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada"
      >
        Crear cuenta
      </a>
    </>
  );
}

export function LoginInfo() {
  return (
    <>
      <h3 className="auth-card__info-title">
        TU CUENTA TE ABRE
        <br />
        TODO EL <span className="auth-gold-word">PORTAL</span>.
      </h3>
      <p className="auth-card__info-body mt-4">
        Con una sola cuenta accedés al calendario, los apuntes, las permutas y
        los beneficios de Comunidad Morada.
      </p>
      <p className="auth-card__info-note">
        Es gratis y es solo para estudiantes de Ciencias Económicas.
      </p>
    </>
  );
}
