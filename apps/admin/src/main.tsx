import { SentryErrorBoundary } from "@franja/ui/components/sentry-error-boundary";
import { initSentry } from "@franja/ui/lib/sentry";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./hooks/use-auth";
import { App } from "./App";
import "./index.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element not found");
}

initSentry();

createRoot(root).render(
  <SentryErrorBoundary homeHref="/">
    <StrictMode>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </StrictMode>
  </SentryErrorBoundary>,
);
