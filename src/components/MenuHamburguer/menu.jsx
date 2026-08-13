import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../services/AuthProvider";
import * as H from "./menu";
import { useWhatsAppStatus } from "../../hooks/useWhatsappStatus";
import {
  Menu,
  X,
  LayoutDashboard,
  ClipboardList,
  BarChart2,
  ScrollText,
  Users,
  CalendarClock,
  Wrench,
  User,
  LogOut,
} from "lucide-react";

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
    const diff = new Date("2026-06-23") - new Date();
    const dias = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return dias > 0 ? dias : 0;
  };

  const dias = calcularDiasRestantes();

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
          {menuAberto ? <X size={22} /> : <Menu size={22} />}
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
          <LayoutDashboard size={17} /> Painel
        </H.MenuItem>

        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem
            $active={location.pathname === "/tabela"}
            onClick={() => handleNavigation("/tabela")}
          >
            <ClipboardList size={17} /> Tabela
          </H.MenuItem>
        )}

        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem
            $active={location.pathname === "/dashboard"}
            onClick={() => handleNavigation("/dashboard")}
          >
            <BarChart2 size={17} /> Dashboard
          </H.MenuItem>
        )}

        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem
            $active={location.pathname === "/logs"}
            onClick={() => handleNavigation("/logs")}
          >
            <ScrollText size={17} /> Logs
          </H.MenuItem>
        )}

        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem onClick={() => navigate("/usuarios")}>
            <Users size={17} /> Gerenciar Usuários
          </H.MenuItem>
        )}

        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem
            $active={location.pathname === "/servico"}
            onClick={() => handleNavigation("/servico")}
          >
            <CalendarClock size={17} /> Gerenciar Serviços
          </H.MenuItem>
        )}

        {user?.funcoes?.includes("ADMIN") && (
          <H.MenuItem
            $active={location.pathname === "/equipamento"}
            onClick={() => handleNavigation("/equipamento")}
          >
            <Wrench size={17} /> Gerenciar Equipamentos
          </H.MenuItem>
        )}

        <H.MenuItem
          $active={location.pathname === "/perfil"}
          onClick={() => handleNavigation("/perfil")}
        >
          <User size={17} /> Meu Perfil
        </H.MenuItem>

        <H.FooterConfig>
          <H.UserLabel>
            LOGADO: <strong>{user?.nome}</strong>
          </H.UserLabel>
          <H.MenuItem
            onClick={logout}
            style={{ color: "#ef4444", padding: "10px 0" }}
          >
            <LogOut size={17} /> Logout
          </H.MenuItem>
        </H.FooterConfig>
      </H.Sidebar>
    </>
  );
}
