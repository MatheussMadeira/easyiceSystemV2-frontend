import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useAuth } from "./services/AuthProvider";
import LoadingScreen from "./components/LoadingScreen/LoadingScreen";
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";
import TabelaOS from "./pages/Table/TabelaOS";
import Dashboard from "./pages/Dashboard/Dashboard";
import Perfil from "./pages/Perfil/Perfil";
import Logs from "./pages/Logs/Logs";
import GerenciarUsuarios from "./pages/GerenciarUsuarios/GerenciarUsuarios";
import GerenciaServicos from "./pages/GerenciaServico/GerenciaServico";
import GerenciarEquipamento from "./pages/GerenciarEquipamento/GerenciarEquipamento";
import { Clock } from "lucide-react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

function getStatusSistema() {
  const agora = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/Sao_Paulo" }),
  );

  const dia = agora.getDay();
  const hora = agora.getHours();

  if (dia === 0 || dia === 6) return "fimdesemana";
  if (hora < 7 || hora >= 17) return "fora_horario";
  return "aberto";
}

function ForaDoHorario({ motivo }) {
  const { logout } = useAuth();

  const config =
    {
      fimdesemana: {
        icon: "🛋️",
        titulo: "Final de Semana",
        msg: "O sistema está disponível apenas de segunda a sexta, das 07h às 17h.",
      },
      fora_horario: {
        icon: "🌙",
        titulo: "Fora do Horário",
        msg: "O sistema está disponível de segunda a sexta, das 07h às 17h.",
      },
    }[motivo] ?? {};

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#09090b",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "24px",
        padding: "32px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          background: "rgba(245,158,11,0.1)",
          border: "1px solid rgba(245,158,11,0.3)",
          borderRadius: "50%",
          padding: "24px",
          fontSize: "40px",
        }}
      >
        {config.icon}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <h1
          style={{
            color: "#fafafa",
            fontSize: "24px",
            fontWeight: 700,
            margin: 0,
          }}
        >
          {config.titulo}
        </h1>
        <p
          style={{
            color: "#71717a",
            fontSize: "15px",
            margin: 0,
            maxWidth: "400px",
          }}
        >
          {config.msg}
        </p>
      </div>

      <div
        style={{
          background: "#18181b",
          border: "1px solid #27272a",
          borderRadius: "12px",
          padding: "16px 24px",
          fontSize: "14px",
          color: "#a1a1aa",
        }}
      >
        🕐 Agora:{" "}
        {new Date().toLocaleString("pt-BR", {
          timeZone: "America/Sao_Paulo",
          weekday: "long",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </div>
      <button
        onClick={logout}
        style={{
          background: "transparent",
          border: "1px solid #3f3f46",
          color: "#71717a",
          padding: "10px 24px",
          borderRadius: "8px",
          fontSize: "14px",
          cursor: "pointer",
          transition: "all 0.2s",
        }}
        onMouseEnter={(e) => {
          e.target.style.borderColor = "#ef4444";
          e.target.style.color = "#ef4444";
        }}
        onMouseLeave={(e) => {
          e.target.style.borderColor = "#3f3f46";
          e.target.style.color = "#71717a";
        }}
      >
        Sair da conta
      </button>
    </div>
  );
}

const PrivateRoute = ({ children, adminOnly = false }) => {
  const { signed, loadingAuth, user } = useAuth();

  if (loadingAuth) return null;
  if (!signed) return <Navigate to="/login" />;
  if (adminOnly && !user?.funcoes?.includes("ADMIN"))
    return <Navigate to="/" />;

  return children;
};

function App() {
  const { signed, loadingAuth, user } = useAuth();

  if (loadingAuth) {
    return <LoadingScreen message="Iniciando sessão..." />;
  }
  const isAdmin = user?.funcoes?.includes("ADMIN");
  const status = getStatusSistema();

  if (signed && !isAdmin && status !== "aberto") {
    return <ForaDoHorario motivo={status} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          <Route
            path="/login"
            element={signed ? <Navigate to="/" /> : <Login />}
          />

          <Route
            path="/"
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }
          />

          <Route
            path="/tabela"
            element={
              <PrivateRoute>
                <TabelaOS />
              </PrivateRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <PrivateRoute>
                <Perfil />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/logs"
            element={
              <PrivateRoute>
                <Logs />
              </PrivateRoute>
            }
          />
          <Route
            path="/usuarios"
            element={
              <PrivateRoute adminOnly={true}>
                <GerenciarUsuarios />
              </PrivateRoute>
            }
          />
          <Route
            path="/servico"
            element={
              <PrivateRoute>
                <GerenciaServicos />
              </PrivateRoute>
            }
          />
          <Route
            path="/equipamento"
            element={
              <PrivateRoute>
                <GerenciarEquipamento />
              </PrivateRoute>
            }
          />

          <Route path="*" element={<Navigate to={signed ? "/" : "/login"} />} />
        </Routes>
      </Router>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
