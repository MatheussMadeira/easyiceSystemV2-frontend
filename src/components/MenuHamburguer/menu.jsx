import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../services/AuthProvider";
import * as H from "./menu";
import { useWhatsAppStatus } from "../../hooks/useWhatsappStatus";

export default function MenuGlobal() {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout } = useAuth();

  const [menuAberto, setMenuAberto] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const { isOnline, loading } = useWhatsAppStatus(60000);

  const handleNavigation = (path) => {
    if (location.pathname === path) {
      setMenuAberto(false);
      return;
    }
    setIsNavigating(true);
    setMenuAberto(false);
    setTimeout(() => {
      navigate(path);
      setIsNavigating(false);
    }, 400);
  };
  const calcularDiasRestantes = () => {
    const dataExpiracao = new Date("2026-06-23");
    const hoje = new Date();

    const diffTempo = dataExpiracao - hoje;
    const diffDias = Math.ceil(diffTempo / (1000 * 60 * 60 * 24));

    return diffDias > 0 ? diffDias : 0;
  };

  const dias = calcularDiasRestantes();

  const getStatusKey = () => {
    if (loading) return "loading";
    return isOnline ? "online" : "offline";
  };
  const getStatusLabel = () => {
    if (loading) return "Verificando...";
    return isOnline ? "WhatsApp On" : "WhatsApp Off";
  };
  return (
    <>
      {isNavigating && (
        <H.TransitionOverlay>
          <H.Spinner />
          <h2>Carregando...</h2>
        </H.TransitionOverlay>
      )}

      <H.TopHeader>
        <H.MenuToggle onClick={() => setMenuAberto(!menuAberto)}>
          {menuAberto ? "✕" : "☰"}
        </H.MenuToggle>
      </H.TopHeader>

      <H.MenuOverlay
        $isOpen={menuAberto}
        onClick={() => setMenuAberto(false)}
      />

      <H.Sidebar $isOpen={menuAberto}>
        {user?.nome === "ADMIN NOVO" && (
          <H.StatusContainer $dias={dias}>
            <H.StatusDot $dias={dias} />
            <H.StatusText $dias={dias}>Renovação em {dias} dias</H.StatusText>
          </H.StatusContainer>
        )}
        <H.MenuItem
          $active={location.pathname === "/"}
          onClick={() => handleNavigation("/")}
        >
          🗂️ Painel
        </H.MenuItem>

        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem
            $active={location.pathname === "/tabela"}
            onClick={() => handleNavigation("/tabela")}
          >
            📊 Tabela
          </H.MenuItem>
        )}

        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem
            $active={location.pathname === "/dashboard"}
            onClick={() => handleNavigation("/dashboard")}
          >
            📈 Dashboard
          </H.MenuItem>
        )}
        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem
            $active={location.pathname === "/logs"}
            onClick={() => handleNavigation("/logs")}
          >
            💻 Logs
          </H.MenuItem>
        )}
        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem onClick={() => navigate("/usuarios")}>
            👥 Gerenciar Usuários
          </H.MenuItem>
        )}
        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem
            $active={location.pathname === "/servico"}
            onClick={() => handleNavigation("/servico")}
          >
            🔨 Gerenciar Serviços
          </H.MenuItem>
        )}
        <H.MenuItem
          $active={location.pathname === "/perfil"}
          onClick={() => handleNavigation("/perfil")}
        >
          👤 Meu Perfil
        </H.MenuItem>

        <H.FooterConfig>
          <H.UserLabel>
            LOGADO: <strong>{user?.nome}</strong>
          </H.UserLabel>

          <H.MenuItem
            onClick={logout}
            style={{ color: "#ef4444", padding: "10px 0" }}
          >
            ➜ Logout
          </H.MenuItem>
        </H.FooterConfig>
      </H.Sidebar>
    </>
  );
}
