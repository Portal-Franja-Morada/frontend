import { SentryErrorBoundary } from "@franja/ui/components/sentry-error-boundary";
import { initSentry } from "@franja/ui/lib/sentry";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./hooks/use-auth";
import { App } from "./App";
import { getLandingSiteUrl } from "./lib/constants";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

initSentry();

createRoot(root).render(
  <SentryErrorBoundary homeHref={getLandingSiteUrl()}>
    <StrictMode>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </StrictMode>
  </SentryErrorBoundary>,
);
