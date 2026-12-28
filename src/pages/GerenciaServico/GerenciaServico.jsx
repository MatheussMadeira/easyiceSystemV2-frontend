import React, { useEffect, useState, useCallback } from "react";
import * as S from "./styles";
import api from "../../services/api";
import Swal from "sweetalert2";
import MenuGlobal from "../../components/MenuHamburguer/menu.jsx";
import {
  User,
  AlertTriangle,
  ToggleLeft,
  ToggleRight,
  Pencil,
  X,
  Save,
  FilePlus2,
} from "lucide-react";

const swalConfig = {
  background: "#09090b",
  color: "#fafafa",
  confirmButtonColor: "#3b82f6",
  cancelButtonColor: "#27272a",
};

const GerenciaServicos = () => {
  const [preventivas, setPreventivas] = useState([]);
  const [osAtrasadas, setOsAtrasadas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editando, setEditando] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchPreventivas = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/os/preventivas");
      setPreventivas(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ [ALTERAÇÃO 1] Agora usa o campo atrasada retornado pelo backend
  // Não depende mais de dataPrevista (que era preenchida manualmente pelo executor)
  const fetchOsAtrasadas = useCallback(async () => {
    try {
      const { data } = await api.get("/os", {
        params: {
          tipo: "PREVENTIVA",
          situacao: "EM ABERTO",
        },
      });
      setOsAtrasadas(data.filter((os) => os.atrasada === true));
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchPreventivas();
    fetchOsAtrasadas();
  }, [fetchPreventivas, fetchOsAtrasadas]);

  // Dias restantes para a próxima execução do ServicoFrequente
  const calcularDias = (data) => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const alvo = new Date(data);
    alvo.setHours(0, 0, 0, 0);
    return Math.ceil((alvo - hoje) / (1000 * 60 * 60 * 24));
  };

  // Dias de atraso = hoje - dataAbertura
  const calcularDiasAtraso = (os) => {
    const abertura = new Date(os.dataAbertura);
    abertura.setHours(0, 0, 0, 0);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    return Math.ceil((hoje - abertura) / (1000 * 60 * 60 * 24));
  };

  // ── Toggle ────────────────────────────────────────
  const handleToggle = async (preventiva) => {
    const acao = preventiva.ativo ? "desabilitar" : "habilitar";
    const { isConfirmed } = await Swal.fire({
      ...swalConfig,
      icon: "question",
      title: `${preventiva.ativo ? "Desabilitar" : "Habilitar"} preventiva?`,
      text: `"${preventiva.nome}" será ${acao}da.`,
      showCancelButton: true,
      confirmButtonText: `Sim, ${acao}`,
      cancelButtonText: "Cancelar",
      confirmButtonColor: preventiva.ativo ? "#ef4444" : "#10b981",
    });
    if (!isConfirmed) return;
    try {
      await api.patch(`/os/preventivas/${preventiva._id}/toggle`);
      await fetchPreventivas();
      Swal.fire({
        ...swalConfig,
        icon: "success",
        title: `Preventiva ${
          preventiva.ativo ? "desabilitada" : "habilitada"
        }!`,
        timer: 2000,
        showConfirmButton: false,
      });
    } catch {
      Swal.fire({
        ...swalConfig,
        icon: "error",
        title: "Erro ao alterar status.",
      });
    }
  };

  // ── Gerar OS manualmente ──────────────────────────
  // Usado para recuperar uma OS preventiva apagada por engano. Não dispara
  // WhatsApp: é uma correção, o executor já foi avisado no ciclo original.
  const handleGerarOS = async (preventiva) => {
    const { isConfirmed } = await Swal.fire({
      ...swalConfig,
      icon: "question",
      title: "Gerar OS agora?",
      html: `<p>Será criada uma nova OS em aberto para <strong>"${preventiva.nome}"</strong>.</p>
             <p style="font-size:13px;color:#71717a;margin-top:10px">
               🔕 Nenhuma mensagem de WhatsApp será enviada.<br/>
               📅 A data da próxima execução automática não muda.
             </p>`,
      showCancelButton: true,
      confirmButtonText: "Sim, gerar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#10b981",
    });
    if (!isConfirmed) return;

    try {
      const { data } = await api.post(
        `/os/preventivas/${preventiva._id}/executar`,
        { notificar: false }
      );
      await Promise.all([fetchPreventivas(), fetchOsAtrasadas()]);
      Swal.fire({
        ...swalConfig,
        icon: "success",
        title: `OS #${data.numeroOS} criada!`,
        text: "A preventiva voltou a aparecer no painel inicial.",
        confirmButtonColor: "#10b981",
      });
    } catch (err) {
      Swal.fire({
        ...swalConfig,
        icon: "error",
        title: "Erro ao gerar OS",
        text: err.response?.data?.erro || "Não foi possível criar a OS.",
      });
    }
  };

  // ── Abrir edição ──────────────────────────────────
  const handleAbrirEdicao = (preventiva) => {
    setEditando(preventiva);
    setEditForm({
      nome: preventiva.nome || "",
      setor: preventiva.setor || "",
      equipamento: preventiva.equipamento || "",
      executorPadrao: preventiva.executorPadrao || "",
      prioridade: preventiva.prioridade || "Normal",
      periodicidadeDias: preventiva.periodicidadeDias || "",
      tempoExecucao: preventiva.tempoExecucao || "",
      descricao: preventiva.descricao || "",
    });
  };

  // ── Salvar edição ─────────────────────────────────
  const handleSalvarEdicao = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(
        `/os/preventivas/${editando._id}`,
        editForm
      );
      await Promise.all([fetchPreventivas(), fetchOsAtrasadas()]);
      setEditando(null);

      const sincronizadas = data?.sincronizacao?.numeros || [];
      Swal.fire({
        ...swalConfig,
        icon: "success",
        title: "Preventiva atualizada!",
        html: sincronizadas.length
          ? `<p style="font-size:13px;color:#a1a1aa">
               🔄 O novo prazo foi aplicado também ${
                 sincronizadas.length === 1 ? "na OS" : "nas OS"
               }
               <strong>${sincronizadas.map((n) => `#${n}`).join(", ")}</strong>,
               que ${sincronizadas.length === 1 ? "já estava" : "já estavam"} em andamento.
             </p>`
          : undefined,
        timer: sincronizadas.length ? undefined : 2000,
        showConfirmButton: sincronizadas.length > 0,
      });
    } catch (err) {
      Swal.fire({
        ...swalConfig,
        icon: "error",
        title: err.response?.data?.erro || "Erro ao salvar.",
      });
    }
  };

  const stats = {
    total: preventivas.length,
    ativas: preventivas.filter((p) => p.ativo).length,
    inativas: preventivas.filter((p) => !p.ativo).length,
    vencidas: preventivas.filter(
      (p) => p.ativo && calcularDias(p.proximaExecucao) <= 0
    ).length,
  };

  // ── Estilos inline do modal de edição ─────────────
  const modalStyle = {
    overlay: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.7)",
      zIndex: 9999,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    box: {
      background: "#18181b",
      border: "1px solid #27272a",
      borderRadius: "12px",
      padding: "28px",
      width: "100%",
      maxWidth: "520px",
      display: "flex",
      flexDirection: "column",
      gap: "20px",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" },
    label: {
      fontSize: "11px",
      fontWeight: 600,
      color: "#71717a",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      marginBottom: "6px",
    },
    input: {
      width: "100%",
      padding: "10px 14px",
      background: "#09090b",
      border: "1px solid #3f3f46",
      borderRadius: "8px",
      color: "#fafafa",
      fontSize: "14px",
      outline: "none",
      boxSizing: "border-box",
      fontFamily: "inherit",
    },
    footer: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "12px",
      marginTop: "20px",
    },
    btnCancel: {
      background: "transparent",
      border: "1px solid #3f3f46",
      color: "#a1a1aa",
      padding: "10px 20px",
      borderRadius: "8px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      fontSize: "14px",
    },
    btnSave: {
      background: "#3b82f6",
      border: "none",
      color: "white",
      padding: "10px 20px",
      borderRadius: "8px",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      fontSize: "14px",
      fontWeight: 600,
    },
  };

  const inputField = (label, name, type = "text", span = false) => (
    <div style={span ? { gridColumn: "1 / -1" } : {}}>
      <p style={modalStyle.label}>{label}</p>
      <input
        type={type}
        value={editForm[name] || ""}
        onChange={(e) => setEditForm((p) => ({ ...p, [name]: e.target.value }))}
        style={modalStyle.input}
      />
    </div>
  );

  return (
    <S.Container>
      <MenuGlobal />
      <S.Content>
        <S.HeaderPage>
          <div>
            <h1>Gerência de Preventivas</h1>
            <p>Gerencie as manutenções preventivas recorrentes</p>
          </div>
        </S.HeaderPage>

        {/* Stats */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "24px",
          }}
        >
          {[
            { label: "Total", value: stats.total, color: "#a1a1aa" },
            { label: "Ativas", value: stats.ativas, color: "#10b981" },
            { label: "Inativas", value: stats.inativas, color: "#71717a" },
            { label: "Vencidas", value: stats.vencidas, color: "#ef4444" },
            {
              label: "OS em Atraso",
              value: osAtrasadas.length,
              color: "#f59e0b",
            },
          ].map((c) => (
            <div
              key={c.label}
              style={{
                background: "#18181b",
                border: "1px solid #27272a",
                borderRadius: "10px",
                padding: "16px 20px",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                flex: "1",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  color: "#71717a",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                {c.label}
              </span>
              <strong style={{ fontSize: "24px", color: c.color }}>
                {c.value}
              </strong>
            </div>
          ))}
        </div>

        {/* Tabela de Regras */}
        <S.Section>
          <h3>Regras de Manutenção Configuradas</h3>
          <S.TableContainer>
            <S.Table>
              <thead>
                <tr>
                  <th>Serviço</th>
                  <th>Setor / Equipamento</th>
                  <th>Responsável</th>
                  <th>Frequência</th>
                  <th>Tempo Exec.</th>
                  <th>Próxima OS</th>
                  <th>Dias Restantes</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="9"
                      style={{
                        textAlign: "center",
                        padding: "20px",
                        color: "#71717a",
                      }}
                    >
                      Carregando...
                    </td>
                  </tr>
                ) : preventivas.length === 0 ? (
                  <tr>
                    <td
                      colSpan="9"
                      style={{
                        textAlign: "center",
                        padding: "20px",
                        color: "#71717a",
                      }}
                    >
                      Nenhuma preventiva configurada. Crie uma OS do tipo
                      Preventiva.
                    </td>
                  </tr>
                ) : (
                  preventivas.map((p) => {
                    const dias = calcularDias(p.proximaExecucao);
                    return (
                      <tr key={p._id} style={{ opacity: p.ativo ? 1 : 0.5 }}>
                        <td>
                          <strong>{p.nome}</strong>
                        </td>
                        <td>
                          <span style={{ fontSize: "12px" }}>
                            {p.setor}
                            <br />
                            <span style={{ color: "#71717a" }}>
                              {p.equipamento}
                            </span>
                          </span>
                        </td>
                        <td>
                          <S.UserBadge>
                            <User size={12} /> {p.executorPadrao}
                          </S.UserBadge>
                        </td>
                        <td>A cada {p.periodicidadeDias} dias</td>
                        <td>
                          {" "}
                          <span style={{ fontSize: "12px", color: "#a1a1aa" }}>
                            {p.tempoExecucao || 1} dia
                            {(p.tempoExecucao || 1) !== 1 ? "s" : ""}
                          </span>
                        </td>
                        <td>
                          {new Date(p.proximaExecucao).toLocaleDateString(
                            "pt-BR"
                          )}
                        </td>
                        <td>
                          <span
                            style={{
                              fontWeight: 600,
                              color:
                                dias <= 0
                                  ? "#ef4444"
                                  : dias <= 3
                                  ? "#f59e0b"
                                  : "#10b981",
                            }}
                          >
                            {dias <= 0
                              ? `${Math.abs(dias)}d atrasado`
                              : `${dias} dias`}
                          </span>
                        </td>
                        <td>
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: 600,
                              padding: "3px 10px",
                              borderRadius: "999px",
                              background: p.ativo
                                ? "rgba(16,185,129,0.1)"
                                : "rgba(113,113,122,0.1)",
                              color: p.ativo ? "#10b981" : "#71717a",
                            }}
                          >
                            {p.ativo ? "Ativa" : "Inativa"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              onClick={() => handleAbrirEdicao(p)}
                              title="Editar preventiva"
                              style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: "#3b82f6",
                              }}
                            >
                              <Pencil size={16} />
                            </button>
                            {p.ativo && (
                              <button
                                onClick={() => handleGerarOS(p)}
                                title="Gerar OS agora (sem WhatsApp)"
                                style={{
                                  background: "none",
                                  border: "none",
                                  cursor: "pointer",
                                  color: "#10b981",
                                }}
                              >
                                <FilePlus2 size={16} />
                              </button>
                            )}
                            <button
                              onClick={() => handleToggle(p)}
                              title={p.ativo ? "Desabilitar" : "Habilitar"}
                              style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: p.ativo ? "#ef4444" : "#10b981",
                              }}
                            >
                              {p.ativo ? (
                                <ToggleRight size={22} />
                              ) : (
                                <ToggleLeft size={22} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </S.Table>
          </S.TableContainer>
        </S.Section>

        {/* ✅ [ALTERAÇÃO 4] Tabela de OS atrasadas — usa prazo real (dataAbertura + periodicidadeDias) */}
        {osAtrasadas.length > 0 && (
          <S.Section>
            <h3
              style={{
                color: "#f59e0b",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <AlertTriangle size={18} /> OS Preventivas em Atraso (
              {osAtrasadas.length})
            </h3>
            <S.TableContainer>
              <S.Table>
                <thead>
                  <tr>
                    <th>#OS</th>
                    <th>Serviço / Equipamento</th>
                    <th>Executor</th>
                    <th>Situação</th>
                    <th>Aberta em</th>
                    <th>Atraso</th>
                  </tr>
                </thead>
                <tbody>
                  {osAtrasadas.map((os) => {
                    const diasAtraso = calcularDiasAtraso(os);
                    return (
                      <tr key={os._id}>
                        <td>
                          <strong>#{os.numeroOS}</strong>
                        </td>
                        <td>
                          {os.equipamento}
                          <br />
                          <span style={{ fontSize: "11px", color: "#71717a" }}>
                            {os.setor}
                          </span>
                        </td>
                        <td>{os.executor || "Não atribuído"}</td>
                        <td>
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: 600,
                              padding: "3px 8px",
                              borderRadius: "999px",
                              background: "rgba(245,158,11,0.1)",
                              color: "#f59e0b",
                            }}
                          >
                            {os.situacao}
                          </span>
                        </td>
                        <td>
                          {new Date(os.dataAbertura).toLocaleDateString(
                            "pt-BR"
                          )}
                        </td>
                        <td>
                          <span style={{ color: "#ef4444", fontWeight: 600 }}>
                            {diasAtraso} dia{diasAtraso !== 1 ? "s" : ""}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </S.Table>
            </S.TableContainer>
          </S.Section>
        )}
      </S.Content>

      {/* ── Modal de Edição ── */}
      {editando && (
        <div style={modalStyle.overlay} onClick={() => setEditando(null)}>
          <div style={modalStyle.box} onClick={(e) => e.stopPropagation()}>
            <div style={modalStyle.header}>
              <h3 style={{ color: "#fafafa", margin: 0, fontSize: "16px" }}>
                Editar Preventiva
              </h3>
              <button
                onClick={() => setEditando(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#71717a",
                  cursor: "pointer",
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalvarEdicao}>
              <div style={modalStyle.grid}>
                {inputField("Nome do Serviço", "nome", "text", true)}
                {inputField("Setor", "setor")}
                {inputField("Equipamento", "equipamento")}
                {inputField("Executor Padrão", "executorPadrao")}
                {inputField("Prioridade", "prioridade")}
                {inputField(
                  "Periodicidade (dias)",
                  "periodicidadeDias",
                  "number"
                )}
                {inputField(
                  "Tempo de Execução (dias)",
                  "tempoExecucao",
                  "number"
                )}{" "}

                {inputField("Descrição", "descricao", "text", true)}
              </div>

              <div style={modalStyle.footer}>
                <button
                  type="button"
                  style={modalStyle.btnCancel}
                  onClick={() => setEditando(null)}
                >
                  <X size={14} /> Cancelar
                </button>
                <button type="submit" style={modalStyle.btnSave}>
                  <Save size={14} /> Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </S.Container>
  );
};

export default GerenciaServicos;
