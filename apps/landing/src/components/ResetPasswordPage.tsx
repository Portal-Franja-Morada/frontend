import { Button } from "@franja/ui/components/button";
import { PasswordToggle } from "@franja/ui/components/password-toggle";
import { authBusyMessageIfApplicable } from "@franja/ui/lib/api-error-messages";
import { cn } from "@franja/ui/lib/utils";
import {
  type FormEvent,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { PasswordRules, SavedLabel } from "./PasswordRules";
import { PASSWORD_HINT, isPasswordValid } from "../lib/auth-constants";
import { ApiError, isNetworkError, resetPassword } from "../lib/auth-api";
import {
  authInputErrorClassName,
  authPasswordInputClassName,
} from "../lib/auth-form";

function readToken(): string | null {
  return (
    new URLSearchParams(window.location.search).get("token")?.trim() ?? null
  );
}

const subscribeToken = () => () => {};
const readTokenOnServer = () => undefined;

/**
 * La página es estática: el HTML se genera sin query. En el servidor y en el
 * primer render del cliente el token es `undefined` ("todavía no se leyó"),
 * así el HTML coincide con la hidratación y no se afirma nada del enlace.
 */
function useResetToken(): string | null | undefined {
  return useSyncExternalStore(subscribeToken, readToken, readTokenOnServer);
}

export function ResetPasswordPage() {
  const passwordId = useId();
  const token = useResetToken();
  const tokenReady = token !== undefined;

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [saved, setSaved] = useState(false);
  const submittedTimeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (submittedTimeoutRef.current !== null) {
        window.clearTimeout(submittedTimeoutRef.current);
      }
    },
    [],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saved) {
      return;
    }
    setPasswordError(null);
    setRequestError(null);

    if (!tokenReady) {
      return;
    }

    if (!token) {
      setRequestError("El enlace no es válido o ya venció.");
      return;
    }

    if (!isPasswordValid(password)) {
      setPasswordError(PASSWORD_HINT);
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token, password);
      setSaved(true);
      submittedTimeoutRef.current = window.setTimeout(() => {
        setSubmitted(true);
      }, 900);
    } catch (error) {
      setSaved(false);
      if (isNetworkError(error)) {
        setRequestError(
          "No pudimos guardar la contraseña. Probá de nuevo en unos segundos.",
        );
        return;
      }
      if (error instanceof ApiError) {
        const authBusy = authBusyMessageIfApplicable(error);
        if (authBusy) {
          setRequestError(authBusy);
          return;
        }
        if (error.status === 429) {
          setRequestError("Demasiados intentos. Probá de nuevo más tarde.");
          return;
        }
        setRequestError(
          error.status >= 500
            ? "No pudimos guardar la contraseña. Probá de nuevo en unos segundos."
            : error.message,
        );
        return;
      }
      setRequestError(
        "No pudimos guardar la contraseña. Probá de nuevo en unos segundos.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header currentPath="/restablecer-clave" />

      <section className="bg-franja-morada px-5 py-14 text-white lg:px-20 lg:py-16">
        <div className="mx-auto w-full max-w-[1280px]">
          <h1 className="text-[26px] font-bold leading-tight lg:text-[36px]">
            ELEGÍ UNA NUEVA CONTRASEÑA.
          </h1>
        </div>
      </section>

      <section className="bg-franja-surface px-5 py-10 lg:px-20 lg:py-14">
        <div className="mx-auto w-full max-w-[560px]">
          <div className="min-h-[320px] rounded-xl bg-white p-6 shadow-sm lg:min-h-[328px] lg:p-10">
            {submitted ? (
              <>
                <p className="text-base text-franja-dark">
                  Tu contraseña se actualizó correctamente.
                </p>
                <a href="/ingresar" className="mt-6 inline-block">
                  <Button className="h-12 w-full rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90">
                    Ingresar
                  </Button>
                </a>
              </>
            ) : (
              <>
                <p className="text-xs font-bold uppercase tracking-wide text-franja-morada">
                  NUEVA CONTRASEÑA
                </p>
                <p className="mt-3 text-base text-franja-muted">
                  {PASSWORD_HINT}
                </p>

                {tokenReady && !token ? (
                  <p className="mt-6 text-sm text-franja-error">
                    El enlace no es válido o ya venció. Pedí uno nuevo desde{" "}
                    <a
                      href="/recuperar-contrasena"
                      className="font-bold underline"
                    >
                      recuperar contraseña
                    </a>
                    .
                  </p>
                ) : (
                  <form
                    className="mt-6 space-y-5"
                    onSubmit={(event) => void handleSubmit(event)}
                    noValidate
                    aria-busy={!tokenReady}
                  >
                    <div className="space-y-2">
                      <label
                        htmlFor={passwordId}
                        className="block text-sm font-bold text-franja-dark"
                      >
                        Contraseña nueva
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
                            if (passwordError) {
                              setPasswordError(null);
                            }
                          }}
                          className={cn(
                            authPasswordInputClassName,
                            passwordError && authInputErrorClassName,
                          )}
                          disabled={loading}
                          aria-invalid={Boolean(passwordError)}
                        />
                        <PasswordToggle
                          visible={showPassword}
                          onToggle={() => setShowPassword((value) => !value)}
                          disabled={loading}
                        />
                      </div>
                      {passwordError ? (
                        <p className="text-sm text-franja-error">
                          {passwordError}
                        </p>
                      ) : null}
                      <PasswordRules password={password} />
                    </div>

                    {requestError ? (
                      <p className="text-sm text-franja-error">
                        {requestError}
                      </p>
                    ) : null}

                    <Button
                      type="submit"
                      disabled={loading}
                      aria-disabled={saved || undefined}
                      className={cn(
                        "h-12 w-full rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90",
                        saved && "pointer-events-none",
                      )}
                    >
                      {saved ? (
                        <SavedLabel />
                      ) : loading ? (
                        "Guardando…"
                      ) : (
                        "Guardar contraseña"
                      )}
                    </Button>
                    <p className="sr-only" role="status" aria-live="polite">
                      {saved ? "Contraseña guardada." : ""}
                    </p>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
