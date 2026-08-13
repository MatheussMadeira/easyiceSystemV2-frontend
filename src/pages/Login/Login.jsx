import React, { useState } from "react";
import * as S from "./styles";
import { useAuth } from "../../services/AuthProvider";
import Swal from "sweetalert2";
import api from "../../services/api";
import { Eye, EyeOff, Wrench } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetStep, setResetStep] = useState(0);
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetErro, setResetErro] = useState("");

  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    try {
      await login(email, password);
    } catch (err) {
      const mensagem =
        err.response?.data?.error || "E-mail ou senha incorretos.";
      setErro(mensagem);
    } finally {
      setCarregando(false);
    }
  };
  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();
    setResetErro("");
    setResetLoading(true);
    try {
      await api.post("/auth/forgot-password", { email: resetEmail });
      setResetStep(2);
    } catch (err) {
      setResetErro(err.response?.data?.error || "Erro ao enviar código.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleRedefinirSenha = async (e) => {
    e.preventDefault();
    setResetErro("");

    if (newPassword !== confirmPassword) {
      setResetErro("As senhas não coincidem.");
      return;
    }
    if (newPassword.length < 6) {
      setResetErro("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    setResetLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email: resetEmail,
        code: resetCode,
        newPassword,
      });

      Swal.fire({
        icon: "success",
        title: "Senha redefinida!",
        text: "Sua senha foi alterada com sucesso.",
        confirmButtonColor: "#3b82f6",
      });

      setResetStep(0);
      setResetEmail("");
      setResetCode("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setResetErro(err.response?.data?.error || "Erro ao redefinir senha.");
    } finally {
      setResetLoading(false);
    }
  };

  const fecharReset = () => {
    setResetStep(0);
    setResetEmail("");
    setResetCode("");
    setNewPassword("");
    setConfirmPassword("");
    setResetErro("");
  };
  return (
    <S.LoginWrapper>
      <S.LoginContainer>
        <S.LoginHeader>
          <S.SystemBadge>
            <Wrench size={14} />
            Gestão de Manutenção
          </S.SystemBadge>
          <h2>EasyIce System</h2>
          <p>Entre com suas credenciais para acessar</p>
        </S.LoginHeader>

        {resetStep === 0 && (
          <S.Form onSubmit={handleSubmit}>
            {erro && <S.ErrorMsg>{erro}</S.ErrorMsg>}

            <S.InputGroup>
              <label>E-mail</label>
              <input
                type="email"
                placeholder="exemplo@easyice.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </S.InputGroup>

            <S.InputGroup>
              <label>Senha</label>
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ width: "100%", paddingRight: "40px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "10px",
                    background: "none",
                    border: "none",
                    color: "#71717a",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </S.InputGroup>

            <S.BotaoEntrar type="submit" disabled={carregando}>
              {carregando ? "Autenticando..." : "Entrar no Sistema"}
            </S.BotaoEntrar>

            {/* 👇 Link de reset */}
            <S.ForgotLink type="button" onClick={() => setResetStep(1)}>
              Esqueci minha senha
            </S.ForgotLink>
          </S.Form>
        )}

        {/* ── Step 1: Informar e-mail ── */}
        {resetStep === 1 && (
          <S.Form onSubmit={handleSolicitarCodigo}>
            <S.ResetSubtitle>
              Informe seu e-mail e enviaremos um código via{" "}
              <strong>WhatsApp</strong>.
            </S.ResetSubtitle>

            {resetErro && <S.ErrorMsg>{resetErro}</S.ErrorMsg>}

            <S.InputGroup>
              <label>E-mail cadastrado</label>
              <input
                type="email"
                placeholder="exemplo@easyice.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
                autoFocus
              />
            </S.InputGroup>

            <S.BotaoEntrar type="submit" disabled={resetLoading}>
              {resetLoading ? "Enviando..." : "📲 Enviar código"}
            </S.BotaoEntrar>
            <S.ForgotLink type="button" onClick={fecharReset}>
              ← Voltar ao login
            </S.ForgotLink>
          </S.Form>
        )}

        {/* ── Step 2: Código + nova senha ── */}
        {resetStep === 2 && (
          <S.Form onSubmit={handleRedefinirSenha}>
            <S.ResetTitle>✅ Código Enviado!</S.ResetTitle>
            <S.ResetSubtitle>
              Digite o código de 6 dígitos recebido no WhatsApp e sua nova
              senha.
            </S.ResetSubtitle>

            {resetErro && <S.ErrorMsg>{resetErro}</S.ErrorMsg>}

            <S.InputGroup>
              <label>Código de verificação</label>
              <input
                type="text"
                placeholder="000000"
                value={resetCode}
                onChange={(e) =>
                  setResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
                maxLength={6}
                autoFocus
                style={{
                  letterSpacing: "0.3em",
                  textAlign: "center",
                  fontSize: "20px",
                }}
              />
            </S.InputGroup>

            <S.InputGroup>
              <label>Nova senha</label>
              <input
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </S.InputGroup>

            <S.InputGroup>
              <label>Confirmar nova senha</label>
              <input
                type="password"
                placeholder="Repita a senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </S.InputGroup>

            <S.BotaoEntrar type="submit" disabled={resetLoading}>
              {resetLoading ? "Redefinindo..." : "Redefinir Senha"}
            </S.BotaoEntrar>

            <S.ForgotLink type="button" onClick={() => setResetStep(1)}>
              ← Reenviar código
            </S.ForgotLink>
          </S.Form>
        )}
      </S.LoginContainer>
    </S.LoginWrapper>
  );
};

export default Login;
