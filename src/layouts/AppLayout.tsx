import { Suspense } from "react";
import { NavLink, Outlet } from "react-router-dom";
import Brand from "../components/Brand";
import { ToastProvider } from "../components/Toast";
import { useAuth } from "../features/auth/AuthContext";
import { usePlacesQuery } from "../features/places/usePlaces";

const ABAS = [
  { to: "/", rotulo: "Dashboard", end: true },
  { to: "/novo", rotulo: "Adicionar local", end: false },
  { to: "/locais", rotulo: "Todos os locais", end: false },
];

function Conteudo() {
  const { isPending, isError, data, refetch } = usePlacesQuery();
  if (isPending) return <div className="cmd-loading">Carregando comanda...</div>;
  if (isError && !data) {
    return (
      <div className="cmd-loading" style={{ color: "#E3A23C" }}>
        Não foi possível carregar seus locais.{" "}
        <button className="cmd-link-btn" onClick={() => refetch()}>
          Tentar de novo
        </button>
      </div>
    );
  }
  return (
    <Suspense fallback={<div className="cmd-loading">Carregando...</div>}>
      <Outlet />
    </Suspense>
  );
}

export default function AppLayout() {
  const { user, signOut } = useAuth();
  return (
    <ToastProvider>
      <div className="comanda-app">
        <div className="cmd-wrap">
          <div className="cmd-userbar">
            <span>{user?.email}</span>
            <button className="cmd-link-btn" onClick={signOut}>
              Sair
            </button>
          </div>
          <Brand />
          <nav className="cmd-tabs">
            {ABAS.map(({ to, rotulo, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `cmd-tab-btn${isActive ? " active" : ""}`}
              >
                {rotulo}
              </NavLink>
            ))}
          </nav>
          <Conteudo />
        </div>
      </div>
    </ToastProvider>
  );
}
