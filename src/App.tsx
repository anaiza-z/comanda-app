import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AuthPage from "./features/auth/AuthPage";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import ResetPasswordPage from "./features/auth/ResetPasswordPage";
import PlaceFormPage from "./features/places/PlaceFormPage";
import PlacesListPage from "./features/places/PlacesListPage";
import AppLayout from "./layouts/AppLayout";
import PublicLayout from "./layouts/PublicLayout";

// os gráficos (recharts) só são baixados quando o dashboard é aberto
const DashboardPage = lazy(() => import("./features/dashboard/DashboardPage"));

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/entrar" element={<AuthPage />} />
        <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="novo" element={<PlaceFormPage />} />
          <Route path="locais" element={<PlacesListPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
