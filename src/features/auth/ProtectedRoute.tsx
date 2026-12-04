import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="comanda-app">
        <div className="cmd-loading">Carregando...</div>
      </div>
    );
  }
  return user ? <Outlet /> : <Navigate to="/entrar" replace />;
}
