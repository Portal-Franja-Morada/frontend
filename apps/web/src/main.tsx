import { SentryErrorBoundary } from "@franja/ui/components/sentry-error-boundary";
import { initSentry } from "@franja/ui/lib/sentry";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { createAppQueryClient } from "./lib/query-client";
import { AuthProvider } from "./hooks/use-auth";
import { App } from "./App";
import { getLandingSiteUrl } from "./lib/constants";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

initSentry();

const queryClient = createAppQueryClient();

createRoot(root).render(
  <SentryErrorBoundary homeHref={getLandingSiteUrl()}>
    <StrictMode>
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <App />
          </AuthProvider>
        </QueryClientProvider>
      </BrowserRouter>
    </StrictMode>
  </SentryErrorBoundary>,
);
