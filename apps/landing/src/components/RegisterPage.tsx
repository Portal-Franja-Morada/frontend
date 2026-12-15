import { Button } from "@franja/ui/components/button";
import { PasswordToggle } from "@franja/ui/components/password-toggle";
import { authBusyMessageIfApplicable } from "@franja/ui/lib/api-error-messages";
import { cn } from "@franja/ui/lib/utils";
import {
  type FormEvent,
  type MouseEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ApiError,
  isNetworkError,
  register as registerApi,
} from "../lib/auth-api";
import {
  isPasswordValid,
  PASSWORD_HINT,
  TERMS_VERSION,
} from "../lib/auth-constants";
import {
  authInputClassName,
  authInputErrorClassName,
  authPasswordInputClassName,
} from "../lib/auth-form";
import { readRegisterDevState } from "../lib/register-dev-state";
import {
  TURNSTILE_SITE_KEY,
  TURNSTILE_VERIFICATION_ERROR,
} from "../lib/turnstile-constants";
import { PasswordRules, SavedLabel } from "./PasswordRules";
import { TurnstileField } from "./TurnstileField";

type FieldErrors = {
  password?: string;
  confirmPassword?: string;
  terms?: string;
};

type RegisterFormProps = {
  /** Solo la vista que abrió la página lee los estados `?estado=` de DEV. */
  devActive: boolean;
  onSwitch: (event: MouseEvent<HTMLAnchorElement>) => void;
};

export function RegisterForm({ devActive, onSwitch }: RegisterFormProps) {
  const formId = useId();
  const emailId = `${formId}-email`;
  const passwordId = `${formId}-password`;
  const confirmId = `${formId}-confirm`;
  const termsId = `${formId}-terms`;

  const devState = useMemo(
    () => (devActive && import.meta.env.DEV ? readRegisterDevState() : null),
    [devActive],
  );

  const [email, setEmail] = useState(
    devState === "email-duplicado" ? "martina.sosa@ejemplo.com" : "",
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(
    devState === "terminos" ? false : devState !== null,
  );
  const [loading, setLoading] = useState(devState === "cargando");
  const [saved, setSaved] = useState(false);
  const redirectTimeoutRef = useRef<number | null>(null);
  const success = devState === "cuenta-creada";
  const [emailDuplicate, setEmailDuplicate] = useState(
    devState === "email-duplicado",
  );
  const [requestError, setRequestError] = useState(
    devState === "error"
      ? "No pudimos crear tu cuenta. Tus datos siguen acá: probá de nuevo."
      : null,
  );
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [turnstileError, setTurnstileError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>(() => {
    if (devState === "contraseñas") {
      return { confirmPassword: "Las contraseñas no coinciden." };
    }
    if (devState === "terminos") {
      return {
        terms:
          "Para crear la cuenta, aceptá los Términos y Condiciones y la Política de Privacidad.",
      };
    }
    return {};
  });

  useEffect(
    () => () => {
      if (redirectTimeoutRef.current !== null) {
        window.clearTimeout(redirectTimeoutRef.current);
      }
    },
    [],
  );

  const refreshTurnstileWidget = () => {
    setTurnstileToken(null);
    setTurnstileResetKey((value) => value + 1);
  };

  const clearFormErrors = () => {
    setRequestError(null);
    setEmailDuplicate(false);
    setFieldErrors({});
    setTurnstileError(null);
  };

  const retryAfterError = () => {
    clearFormErrors();
    refreshTurnstileWidget();
  };

  const isTurnstileFailure = (error: ApiError) =>
    error.status === 400 &&
    error.code === "BAD_REQUEST" &&
    error.message.includes("humano");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (devState || saved) {
      return;
    }

    clearFormErrors();

    const nextFieldErrors: FieldErrors = {};

    if (!isPasswordValid(password)) {
      nextFieldErrors.password = PASSWORD_HINT;
    }

    if (password !== confirmPassword) {
      nextFieldErrors.confirmPassword = "Las contraseñas no coinciden.";
    }

    if (!termsAccepted) {
      nextFieldErrors.terms =
        "Para crear la cuenta, aceptá los Términos y Condiciones y la Política de Privacidad.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    if (!turnstileToken) {
      setTurnstileError(TURNSTILE_VERIFICATION_ERROR);
      return;
    }

    setLoading(true);

    try {
      await registerApi({
        email: email.trim().toLowerCase(),
        password,
        consentimiento: true,
        versionTerminos: TERMS_VERSION,
        turnstileToken,
      });
    } catch (error) {
      setLoading(false);
      setSaved(false);

      if (error instanceof ApiError && error.status === 409) {
        setEmailDuplicate(true);
        setTurnstileToken(null);
        return;
      }

      if (error instanceof Error && error.message.includes("PUBLIC_API_URL")) {
        setRequestError("La API no está configurada en este entorno.");
        return;
      }

      if (isNetworkError(error)) {
        setRequestError(
          "No pudimos crear tu cuenta. Tus datos siguen acá: probá de nuevo.",
        );
        refreshTurnstileWidget();
        return;
      }

      if (error instanceof ApiError) {
        const authBusy = authBusyMessageIfApplicable(error);
        if (authBusy) {
          setRequestError(authBusy);
          refreshTurnstileWidget();
          return;
        }
        if (isTurnstileFailure(error)) {
          setTurnstileError(TURNSTILE_VERIFICATION_ERROR);
          refreshTurnstileWidget();
          return;
        }
        setRequestError(
          error.status >= 500
            ? "No pudimos crear tu cuenta. Tus datos siguen acá: probá de nuevo."
            : error.message,
        );
        refreshTurnstileWidget();
        return;
      }

      setRequestError(
        "No pudimos crear tu cuenta. Tus datos siguen acá: probá de nuevo.",
      );
      refreshTurnstileWidget();
      return;
    }

    setSaved(true);
    redirectTimeoutRef.current = window.setTimeout(() => {
      window.location.assign("/confirmar-email");
    }, 900);
  };

  return (
    <>
      {success ? (
        <SuccessPanel />
      ) : emailDuplicate ? (
        <DuplicateEmailPanel
          email={email || "este email"}
          onSwitch={onSwitch}
        />
      ) : (
        <>
          <p className="text-xs font-bold uppercase tracking-wide text-franja-morada">
            NUEVA CUENTA
          </p>
          <h2 className="mt-3 text-[26px] font-bold text-franja-dark">
            Sumate al portal
          </h2>
          <p className="mt-2 text-base text-franja-muted">
            Usá un email al que tengas acceso: ahí te llegan los avisos de tu
            cuenta.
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
              <label
                htmlFor={passwordId}
                className="block text-sm font-bold text-franja-dark"
              >
                Contraseña
              </label>
              <div className="relative">
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((current) => ({
                        ...current,
                        password: undefined,
                      }));
                    }
                  }}
                  placeholder="Creá una contraseña"
                  className={cn(
                    authPasswordInputClassName,
                    fieldErrors.password && authInputErrorClassName,
                  )}
                  disabled={loading}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? `${passwordId}-error` : passwordId
                  }
                />
                <PasswordToggle
                  visible={showPassword}
                  onToggle={() => setShowPassword((value) => !value)}
                  disabled={loading}
                />
              </div>
              {fieldErrors.password ? (
                <p
                  id={`${passwordId}-error`}
                  className="text-sm text-franja-error"
                  role="alert"
                >
                  {fieldErrors.password}
                </p>
              ) : (
                <p id={passwordId} className="text-[13px] text-franja-muted">
                  {PASSWORD_HINT}
                </p>
              )}
              <PasswordRules password={password} />
            </div>

            <div className="space-y-2">
              <label
                htmlFor={confirmId}
                className="block text-sm font-bold text-franja-dark"
              >
                Confirmar contraseña
              </label>
              <div className="relative">
                <input
                  id={confirmId}
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (fieldErrors.confirmPassword) {
                      setFieldErrors((current) => ({
                        ...current,
                        confirmPassword: undefined,
                      }));
                    }
                  }}
                  placeholder="Repetí la contraseña"
                  className={cn(
                    authPasswordInputClassName,
                    fieldErrors.confirmPassword && authInputErrorClassName,
                  )}
                  disabled={loading}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={
                    fieldErrors.confirmPassword
                      ? `${confirmId}-error`
                      : undefined
                  }
                />
                <PasswordToggle
                  visible={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword((value) => !value)}
                  disabled={loading}
                />
              </div>
              {fieldErrors.confirmPassword ? (
                <p
                  id={`${confirmId}-error`}
                  className="text-sm text-franja-error"
                  role="alert"
                >
                  {fieldErrors.confirmPassword}
                </p>
              ) : null}
            </div>

            <div className="rounded-lg bg-franja-rose px-4 py-4">
              <p className="text-xs font-bold uppercase tracking-wide text-franja-morada">
                DESPUÉS, VERIFICAMOS QUE SEAS ESTUDIANTE
              </p>
              <p className="mt-2 text-[13px] text-franja-dark">
                Al terminar te vamos a pedir tu número de DNI para confirmar que
                estudiás en la facultad.
              </p>
            </div>

            <label
              htmlFor={termsId}
              className="flex min-h-11 cursor-pointer items-start gap-3 py-1"
            >
              <input
                id={termsId}
                type="checkbox"
                checked={termsAccepted}
                onChange={(event) => {
                  setTermsAccepted(event.target.checked);
                  if (fieldErrors.terms) {
                    setFieldErrors((current) => ({
                      ...current,
                      terms: undefined,
                    }));
                  }
                }}
                className="mt-1 size-4 shrink-0 accent-franja-morada"
                disabled={loading}
              />
              <span className="text-[13px] leading-snug text-franja-dark">
                Leí y acepto los{" "}
                <a
                  href="/terminos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-franja-morada"
                  onClick={(event) => event.stopPropagation()}
                >
                  Términos y Condiciones
                </a>{" "}
                y la{" "}
                <a
                  href="/privacidad"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-franja-morada"
                  onClick={(event) => event.stopPropagation()}
                >
                  Política de Privacidad
                </a>
              </span>
            </label>
            {fieldErrors.password ||
            fieldErrors.confirmPassword ||
            fieldErrors.terms ? (
              <p className="text-sm font-bold text-franja-dark">
                Revisá los campos
              </p>
            ) : null}

            {fieldErrors.terms ? (
              <p className="text-sm text-franja-error" role="alert">
                {fieldErrors.terms}
              </p>
            ) : null}

            <TurnstileField
              token={turnstileToken}
              onTokenChange={(value) => {
                setTurnstileToken(value);
                if (value) {
                  setTurnstileError(null);
                }
              }}
              resetKey={turnstileResetKey}
              disabled={loading}
              error={turnstileError}
              onWidgetError={() =>
                setTurnstileError(TURNSTILE_VERIFICATION_ERROR)
              }
            />

            {requestError ? (
              <RequestErrorPanel
                title="Algo no salió bien"
                message={requestError}
                onRetry={retryAfterError}
              />
            ) : null}

            <Button
              type="submit"
              disabled={
                (loading && !saved) || !turnstileToken || !TURNSTILE_SITE_KEY
              }
              aria-disabled={saved || undefined}
              className={cn(
                "auth-card__submit h-12 w-full rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90",
                saved && "pointer-events-none",
              )}
            >
              {saved ? (
                <SavedLabel />
              ) : loading ? (
                "Creando cuenta…"
              ) : (
                "Crear cuenta"
              )}
            </Button>
            <p className="sr-only" role="status" aria-live="polite">
              {saved ? "Cuenta creada. Te llevamos a confirmar tu email." : ""}
            </p>
          </form>

          <div className="mt-6 flex items-center gap-4">
            <span className="h-px flex-1 bg-franja-border" aria-hidden="true" />
            <span className="text-[13px] text-franja-muted">o</span>
            <span className="h-px flex-1 bg-franja-border" aria-hidden="true" />
          </div>

          <p className="mt-6 text-center text-[13px] text-franja-muted">
            ¿Ya te registraste?
          </p>
          <div className="mt-3">
            <a
              href="/ingresar"
              onClick={onSwitch}
              className="flex h-[50px] w-full items-center justify-center rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada"
            >
              Ya tengo cuenta
            </a>
          </div>
        </>
      )}
    </>
  );
}

function SuccessPanel() {
  return (
    <div className="py-2">
      <p className="text-xs font-bold uppercase tracking-wide text-franja-morada">
        CUENTA CREADA
      </p>
      <h2 className="mt-3 text-[26px] font-bold text-franja-dark">
        ¡Cuenta creada!
      </h2>
      <p className="mt-2 text-base text-franja-muted">
        Ya casi está. Ahora verificá que sos estudiante de la facultad.
      </p>
      <a
        href="/confirmar-email"
        className="mt-8 flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90"
      >
        Confirmar email
      </a>
    </div>
  );
}

function DuplicateEmailPanel({
  email,
  onSwitch,
}: {
  email: string;
  onSwitch: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <div className="py-2">
      <p className="text-xs font-bold uppercase tracking-wide text-franja-morada">
        ESE EMAIL YA TIENE CUENTA
      </p>
      <h2 className="mt-3 text-[26px] font-bold text-franja-dark">
        Ese email ya tiene cuenta
      </h2>
      <p className="mt-2 text-base text-franja-muted">
        {email} ya está registrado. Ingresá o recuperá tu contraseña.
      </p>
      <div className="mt-8 space-y-3">
        <a
          href="/ingresar"
          onClick={onSwitch}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-franja-morada text-sm font-bold text-white"
        >
          Ingresar
        </a>
        <a
          href="/recuperar-contrasena"
          className="flex h-[50px] w-full items-center justify-center rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada"
        >
          Recuperar contraseña
        </a>
      </div>
    </div>
  );
}

function RequestErrorPanel({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-franja-error/30 bg-franja-rose px-4 py-4"
    >
      <p className="text-sm font-bold text-franja-error">{title}</p>
      <p className="mt-1 text-sm text-franja-dark">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 text-sm font-bold text-franja-morada"
      >
        Reintentar
      </button>
    </div>
  );
}

export function RegisterInfo() {
  return (
    <>
      <h3 className="auth-card__info-title">
        ES GRATIS Y TE LLEVA
        <br />
        UNOS <span className="auth-gold-word">MINUTOS</span>.
      </h3>
      <ol className="auth-card__info-body mt-6 space-y-5">
        <li className="flex gap-3">
          <span className="font-bold text-franja-gold">1</span>
          <span>Creá tu cuenta con tu email.</span>
        </li>
        <li className="flex gap-3">
          <span className="font-bold text-franja-gold">2</span>
          <span>Verificá que sos estudiante con tu DNI.</span>
        </li>
      </ol>
      <p className="auth-card__info-note">
        ¿No aparecés en el padrón? Acercate al centro de estudiantes y revisamos
        tu caso.
      </p>
    </>
  );
}
