import { Navigate, Route, Routes } from "react-router-dom";
import { GuestRoute } from "./components/GuestRoute";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LoginPage } from "./pages/LoginPage";
import { EventoEditorPage } from "./pages/EventoEditorPage";
import { CalendarioAdminPage } from "./pages/CalendarioAdminPage";
import { EventosPage } from "./pages/EventosPage";
import { NovedadEditorPage } from "./pages/NovedadEditorPage";
import { NovedadesPage } from "./pages/NovedadesPage";
import { PanelPage } from "./pages/PanelPage";
import { ApuntesPage } from "./pages/ApuntesPage";
import { ImportarPadronPage } from "./pages/ImportarPadronPage";
import { PendientesPage } from "./pages/PendientesPage";
import { AdministradoresPage } from "./pages/AdministradoresPage";
import { ReportesPage } from "./pages/ReportesPage";
import { SuperAdminRoute } from "./components/SuperAdminRoute";

export function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <PanelPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/novedades"
        element={
          <ProtectedRoute>
            <NovedadesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/novedades/nueva"
        element={
          <ProtectedRoute>
            <NovedadEditorPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/novedades/:id/editar"
        element={
          <ProtectedRoute>
            <NovedadEditorPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/eventos"
        element={
          <ProtectedRoute>
            <EventosPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/eventos/nuevo"
        element={
          <ProtectedRoute>
            <EventoEditorPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/eventos/:id/editar"
        element={
          <ProtectedRoute>
            <EventoEditorPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/calendario"
        element={
          <ProtectedRoute>
            <CalendarioAdminPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pendientes"
        element={
          <ProtectedRoute>
            <PendientesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reportes"
        element={
          <ProtectedRoute>
            <SuperAdminRoute>
              <ReportesPage />
            </SuperAdminRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/importar-padron"
        element={
          <ProtectedRoute>
            <ImportarPadronPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/apuntes"
        element={
          <ProtectedRoute>
            <ApuntesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/administradores"
        element={
          <ProtectedRoute>
            <SuperAdminRoute>
              <AdministradoresPage />
            </SuperAdminRoute>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
