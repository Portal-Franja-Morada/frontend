import { useCallback, useState } from "react";
import { ApiError } from "../lib/auth-api";
import { resendEmailVerification } from "../lib/verification-api";

export type ResendStatus = "idle" | "sending" | "sent" | "error";

/** Reenvía el mail de confirmación. Si no hay sesión (401), manda a ingresar. */
export function useResendEmail(initial: ResendStatus = "idle") {
  const [status, setStatus] = useState<ResendStatus>(initial);

  const resend = useCallback(async () => {
    setStatus("sending");
    try {
      await resendEmailVerification();
      setStatus("sent");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        window.location.assign("/ingresar");
        return;
      }
      setStatus("error");
    }
  }, []);

  return { status, resend };
}
