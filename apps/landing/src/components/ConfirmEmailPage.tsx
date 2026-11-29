import { Button } from "@franja/ui/components/button";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Footer } from "./Footer";
import { GoldCorner } from "./GoldCorner";
import { Header } from "./Header";
import { SkeletonPanel, StatusPanel } from "./StatusBits";
import { useResendEmail } from "../hooks/use-resend-email";
import { ApiError } from "../lib/auth-api";
import {
  type ConfirmEmailDevState,
  readConfirmEmailDevState,
} from "../lib/confirm-email-dev-state";
import { fetchMeVerification, logout } from "../lib/verification-api";

type Phase = "loading" | "ready" | "error";

const LOGIN_PATH = "/ingresar";
const NEXT_PATH = "/verificacion";

function initialPhase(devState: ConfirmEmailDevState | null): Phase {
  if (devState === "error") {
    return "error";
  }
  if (devState === "reenviado" || devState === "error-reenvio") {
    return "ready";
  }
  return "loading";
}

export function ConfirmEmailPage() {
  const devState = useMemo<ConfirmEmailDevState | null>(
    () => (import.meta.env.DEV ? readConfirmEmailDevState() : null),
    [],
  );

  const [phase, setPhase] = useState<Phase>(initialPhase(devState));
  const [email, setEmail] = useState(
    devState === "reenviado" || devState === "error-reenvio"
      ? "martina.sosa@ejemplo.com"
      : "",
  );
  const { status: resendStatus, resend } = useResendEmail(
    devState === "reenviado"
      ? "sent"
      : devState === "error-reenvio"
        ? "error"
        : "idle",
  );

  const load = useCallback(async () => {
    setPhase("loading");
    try {
      const me = await fetchMeVerification();
      if (me.emailVerificado) {
        window.location.replace(NEXT_PATH);
        return;
      }
      setEmail(me.email);
      setPhase("ready");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        window.location.assign(LOGIN_PATH);
        return;
      }
      setPhase("error");
    }
  }, []);

  useEffect(() => {
    if (devState) {
      return;
    }
    void load();
  }, [devState, load]);

  const handleResend = () => {
    if (devState) {
      return;
    }
    void resend();
  };

  const handleLogout = async () => {
    if (!devState) {
      try {
        await logout();
      } catch {
        // si falla, igual mandamos a ingresar
      }
    }
    window.location.assign(LOGIN_PATH);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header currentPath="/confirmar-email" />

      <section className="bg-franja-morada px-5 py-7 text-white lg:px-20 lg:py-16">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6">
          <p className="hidden text-[13px] leading-5 text-white lg:block">
            Inicio / Mi cuenta / Confirmá tu email
          </p>
          <h1 className="text-[26px] font-bold leading-[34px] lg:text-[36px] lg:leading-[44px]">
            CONFIRMÁ TU EMAIL.
          </h1>
          <GoldCorner />
        </div>
      </section>

      <section className="bg-franja-surface px-5 py-7 lg:px-20 lg:py-16">
        <div className="mx-auto flex w-full max-w-[560px] flex-col items-center">
          {phase === "loading" ? (
            <SkeletonPanel title="Cargando">
              Estamos preparando tu cuenta…
            </SkeletonPanel>
          ) : null}

          {phase === "error" ? (
            <StatusPanel role="alert">
              <p className="text-sm font-bold leading-5 text-franja-error">
                Algo no salió bien
              </p>
              <p className="text-[13px] leading-5 text-franja-muted">
                No pudimos cargar tu cuenta. Probá de nuevo.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (devState) {
                    return;
                  }
                  void load();
                }}
                className="rounded-lg border border-franja-border bg-white px-5 py-3.5 text-sm font-bold leading-5 text-franja-morada"
              >
                Reintentar
              </button>
            </StatusPanel>
          ) : null}

          {phase === "ready" ? (
            <div className="flex w-full flex-col items-center gap-6 rounded-xl border border-franja-border bg-white p-6 lg:p-10">
              <div className="flex size-[120px] items-center justify-center rounded-full bg-franja-rose">
                <img
                  src="/illustration-envelope.svg"
                  alt=""
                  aria-hidden="true"
                  width={76}
                  height={60.8}
                />
              </div>

              <div className="flex w-full flex-col gap-2.5 text-center">
                <h2 className="text-[26px] font-bold leading-[34px] text-franja-dark">
                  Revisá tu correo
                </h2>
                <p className="break-words text-base leading-[26px] text-franja-dark">
                  Te mandamos un mail a <strong>{email}</strong>. Abrí el link
                  para confirmar tu cuenta.
                </p>
                <p className="text-[13px] leading-5 text-franja-muted">
                  El link vence en 24 horas.
                </p>
              </div>

              {resendStatus === "sent" ? (
                <div
                  role="status"
                  className="flex w-full items-start gap-2.5 rounded-[10px] bg-[#edf6f0] px-4 py-3 text-sm font-bold leading-5 text-[#246448]"
                >
                  <span aria-hidden="true">✓</span>
                  <p className="min-w-0 flex-1">Te lo mandamos de nuevo.</p>
                </div>
              ) : null}
              {resendStatus === "error" ? (
                <p
                  role="alert"
                  className="w-full text-center text-sm text-franja-error"
                >
                  No pudimos reenviar el mail. Probá de nuevo.
                </p>
              ) : null}

              <div className="flex w-full flex-col gap-3">
                <Button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="h-12 w-full rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90"
                >
                  Ya lo confirmé
                </Button>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendStatus === "sending"}
                  className="h-12 w-full rounded-lg border border-franja-border bg-white text-sm font-bold text-franja-morada disabled:opacity-60"
                >
                  {resendStatus === "sending" ? "Reenviando…" : "Reenviar mail"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="h-12 w-full rounded-lg text-sm font-bold text-franja-morada"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <Footer />
    </div>
  );
}
