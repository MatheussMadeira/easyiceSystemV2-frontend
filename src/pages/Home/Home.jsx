import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useOS } from "../../hooks/useOS";
import { useGetEquipamentos } from "../../hooks/useEquipamentos.js";
import { useServico } from "../../hooks/useServico.js";
import { useAuth } from "../../services/AuthProvider.jsx";
import ModalBase from "../../components/Modal/ModalBase";
import ModalExecutor from "../../components/ModalExecutor/ModalExecutor";
import * as S from "./styles";
import Swal from "sweetalert2";
import MenuGlobal from "../../components/MenuHamburguer/menu.jsx";
import LoadingScreen from "../../components/LoadingScreen/LoadingScreen.jsx";
import { Calendar, AlertTriangle } from "lucide-react";
import ModalDashboard from "../../components/ModalDashboard/ModalDashboard.jsx";
import api from "../../services/api";
import NotificacaoManualModal from "../../components/NotificacaoManual/NotificacaoManualModal.jsx";
import ResumoPendentesModal from "../../components/NotificacaoManual/ResumoPendentesModal.jsx";
import { useNotificacaoManual } from "../../notificacoes/useNotificacaoManual.js";

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signed, user, login, logout, loadingAuth } = useAuth();

  useEffect(() => {
    if (!signed) navigate("/login");
  }, [signed, navigate]);

  const {
    ordens,
    loading,
    opcoes,
    nextNumber,
    useCreateOs,
    useUpdateOs,
    useLancarPecas,
    opcoesFiltros,
    isCreating,
    isUpdating,
    isLancingPecas,
  } = useOS();

  const [servicos, setServicos] = useState([]);
  const fetchServicos = useCallback(async () => {
    try {
      const { data } = await api.get("/os/preventivas");
      setServicos(data);
    } catch (err) {
      console.error("Erro ao buscar serviços preventivos:", err);
    }
  }, []);

  useEffect(() => {
    fetchServicos();
  }, [fetchServicos]);

  // ✅ Estados de modais e UI
  const [modalAberto, setModalAberto] = useState(false);
  const [modalFechamentoAberto, setModalFechamentoAberto] = useState(false);
  // Segunda etapa do fluxo "Pronto para Finalização": só aparece depois de
  // confirmar peças/MDO, pede o diagnóstico do problema (obrigatório, não
  // vale pra preventiva — essa nunca chega em PRONTO PARA FINALIZAÇÃO).
  const [etapaDiagnostico, setEtapaDiagnostico] = useState(false);
  const [modalExecutorAberto, setModalExecutorAberto] = useState(false);
  const [podeFechar, setPodeFechar] = useState(false);
  const [osFiltradas, setOsFiltradas] = useState([]);
  const [executorNome, setExecutorNome] = useState("");
  const [isSolicitante, setIsSolicitante] = useState("");
  const [tipoMDO, setTipoMDO] = useState("Interna");
  const [dadosModal, setDadosModal] = useState({});
  const [osAtual, setOsAtual] = useState(null);
  const [numeroOSParaBuscar, setNumeroOSParaBuscar] = useState("");
  const [menuAberto, setMenuAberto] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [isModoFinalizacao, setIsModoFinalizacao] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [isModalOSOpen, setIsModalOSOpen] = useState(false);
  const [isModalResumoOpen, setIsModalResumoOpen] = useState(false);
  const [expandedServico, setExpandedServico] = useState(null);
  const [dadosModalResumo, setDadosModalResumo] = useState({
    title: "",
    lista: [],
  });

  // Envio manual de notificações (contingência: sem disparo automático).
  const notif = useNotificacaoManual();
  const [isResumoPendentesOpen, setIsResumoPendentesOpen] = useState(false);

  // ✅ [NOVO] Estado unificado para preventivas (uma única chamada à API)
  const [osPreventivas, setOsPreventivas] = useState([]);
  const [osAtrasadas, setOsAtrasadas] = useState([]);

  const fetchOsPreventivas = useCallback(async () => {
    try {
      const { data } = await api.get("/os", {
        params: {
          tipo: "PREVENTIVA",
          situacao: "EM ABERTO",
        },
      });
      setOsPreventivas(data);
      setOsAtrasadas(data.filter((os) => os.atrasada === true));
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchOsPreventivas();
  }, [fetchOsPreventivas]);

  useEffect(() => {
    setEtapaDiagnostico(false);
  }, [dadosModal.situacao, osAtual?._id]);

  const { data: equipamentosDoSetor = [] } = useGetEquipamentos(
    dadosModal.setor || "",
  );

  if (!signed) return null;

  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
  });

  const swalConfig = {
    background: "#09090b",
    color: "#fafafa",
    confirmButtonColor: "#3b82f6",
    cancelButtonColor: "#27272a",
  };

  const handleNavigation = (path) => {
    if (location.pathname === path) {
      setMenuAberto(false);
      return;
    }
    setIsNavigating(true);
    setTimeout(() => navigate(path), 500);
  };

  const calcularDiasRestantes = (dataVencimento) => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const vencimento = new Date(dataVencimento);
    vencimento.setHours(0, 0, 0, 0);
    return Math.ceil((vencimento - hoje) / (1000 * 60 * 60 * 24));
  };

  const minhasRotinasPendentes = useMemo(() => {
    return servicos.filter((s) => {
      const nomeLogado = user?.nome?.trim().toUpperCase();
      const nomeExecutor = s.executorPadrao?.trim().toUpperCase();
      return nomeExecutor === nomeLogado;
    });
  }, [servicos, user?.nome]);

  // ✅ Abre modal com apenas as atrasadas
  const abrirDetalhesAtrasadas = () => {
    setDadosModalResumo({
      title: "OS's Preventivas Atrasadas",
      lista: osAtrasadas,
    });
    setIsModalResumoOpen(true);
  };

  const isOSPendente = (os) => {
    const status = os?.situacao?.toUpperCase().trim();
    return [
      "ABERTO",
      "EM ABERTO",
      "EM PROCESSO",
      "PRONTO PARA FINALIZAÇÃO",
    ].includes(status);
  };

  const abrirDetalhesResumo = (statusNome) => {
    const filtradas = ordens.filter((os) => {
      const status = os.situacao?.toUpperCase().trim();
      if (statusNome === "TOTAL") {
        return isOSPendente(os);
      }
      return status === statusNome.toUpperCase().trim();
    });
    setDadosModalResumo({
      title:
        statusNome === "TOTAL"
          ? "Todas as OS's Pendentes"
          : `OS's: ${statusNome}`,
      lista: filtradas,
    });
    setIsModalResumoOpen(true);
  };

  const isAdmin = user?.funcoes?.includes("ADMIN");
  const isExecutor = user?.funcoes?.includes("EXECUTOR");
  const isSolicitanteLogado = user?.funcoes?.includes("SOLICITANTE");

  const handleCriar = async () => {
    if (isCreating) return;
    const nomeUsuarioLogado = user?.nome?.toUpperCase().trim();
    const solicitanteSelecionado = dadosModal.solicitante?.toUpperCase().trim();

    if (dadosModal.tipo === "PREVENTIVA") {
      if (!dadosModal.nomeServico?.trim()) {
        return Toast.fire({
          icon: "warning",
          title: "Informe o nome do serviço recorrente!",
        });
      }
      if (
        !dadosModal.periodicidadeDias ||
        Number(dadosModal.periodicidadeDias) <= 0
      ) {
        return Toast.fire({
          icon: "warning",
          title: "Informe a periodicidade em dias!",
        });
      }
      if (!dadosModal.tempoExecucao || Number(dadosModal.tempoExecucao) <= 0) {
        return Toast.fire({
          icon: "warning",
          title: "Informe o tempo de execução em dias!",
        });
      }
    }

    if (!isAdmin) {
      const possuiPendencia = ordens.some(
        (os) =>
          os.solicitante?.toUpperCase().trim() === nomeUsuarioLogado &&
          os.situacao === "PRONTO PARA FINALIZAÇÃO",
      );
      if (possuiPendencia) {
        return Swal.fire({
          ...swalConfig,
          icon: "error",
          title: "Operação não autorizada",
          text: "Você possui Ordens de Serviço aguardando sua finalização. Por favor, finalize as OS's concluídas antes de abrir uma nova.",
          confirmButtonColor: "#ef4444",
        });
      }
    }

    if (!isAdmin && solicitanteSelecionado !== nomeUsuarioLogado) {
      return Swal.fire({
        ...swalConfig,
        title: "Ação Inválida",
        text: `Você só pode abrir ordens de serviço em seu próprio nome (${user?.nome}).`,
        icon: "error",
        confirmButtonColor: "#3b82f6",
      });
    }

    const obrigatorios = fieldsAbertura
      .filter((f) => f.type !== "file")
      .map((f) => f.name);
    const faltantes = obrigatorios.filter(
      (campo) =>
        !dadosModal[campo] || dadosModal[campo].toString().trim() === "",
    );

    if (faltantes.length > 0 || !dadosModal.arquivoAbertura) {
      Toast.fire({
        ...swalConfig,
        icon: "warning",
        title: !dadosModal.arquivoAbertura
          ? "A foto de abertura é obrigatória!"
          : "Preencha todos os campos!",
      });
      return;
    }

    const limiteMB = 50;
    const arquivo = dadosModal.arquivoAbertura;
    if (arquivo instanceof File && arquivo.size > limiteMB * 1024 * 1024) {
      return Swal.fire({
        ...swalConfig,
        icon: "warning",
        title: "Arquivo muito grande!",
        text: `O vídeo/foto excede o limite de ${limiteMB}MB.`,
        confirmButtonColor: "#f59e0b",
      });
    }

    try {
      const formData = new FormData();
      Object.keys(dadosModal).forEach((key) =>
        formData.append(key, dadosModal[key]),
      );

      const novaOSDoBanco = await useCreateOs(formData);
      setIsModalOSOpen(false);
      setDadosModal({});

      if (
        notif.abrirSeManual(novaOSDoBanco, {
          titulo:
            dadosModal.tipo === "PREVENTIVA"
              ? `OS Preventiva #${novaOSDoBanco.numeroOS} criada 🔄`
              : `OS #${novaOSDoBanco.numeroOS} aberta 🚀`,
          subtitulo:
            "A OS foi registrada. O envio automático está desligado — avise o grupo e o técnico pelos botões abaixo.",
        })
      ) {
        return;
      }

      Swal.fire({
        ...swalConfig,
        title:
          dadosModal.tipo === "PREVENTIVA"
            ? "OS Preventiva Criada! 🔄"
            : "OS Aberta com Sucesso! 🚀",
        html: `
        <p>A Ordem de Serviço <strong>#${
          novaOSDoBanco?.numeroOS || nextNumber
        }</strong> foi registrada.</p>
        ${
          dadosModal.tipo === "PREVENTIVA"
            ? `<p style="font-size: 13px; color: #71717a; margin-top: 10px;">
             🔁 <strong>Recorrência:</strong> Nova OS a cada <strong>${dadosModal.periodicidadeDias} dias</strong>.<br/>
             ⏱️ <strong>Tempo de execução:</strong> <strong>${dadosModal.tempoExecucao} dias</strong>.
           </p>`
            : `<p style="font-size: 13px; color: #71717a; margin-top: 10px;">📲 Notificações automáticas enviadas.</p>`
        }
      `,
        icon: "success",
        confirmButtonColor: "#10b981",
        confirmButtonText: "Entendido",
      });
    } catch (err) {
      let msg = "Não foi possível abrir a OS.";
      if (err.response?.status === 413 || err.message?.includes("too large")) {
        msg = "O arquivo selecionado é muito grande! O limite é de 50MB.";
      } else if (err.response?.data?.erro) {
        msg = err.response.data.erro;
      }
      Swal.fire({
        ...swalConfig,
        title: "Erro no Upload",
        text: msg,
        icon: "error",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  const preventivosAgrupados = useMemo(() => {
    const osPorServico = {};
    ordens.forEach((os) => {
      if (!os.servicoFrequenteId) return;
      if (!osPorServico[os.servicoFrequenteId]) {
        osPorServico[os.servicoFrequenteId] = [];
      }
      osPorServico[os.servicoFrequenteId].push(os);
    });

    // Todo serviço recorrente ativo aparece, mesmo sem nenhuma OS pendente no
    // momento — o card serve como visão geral, não só de pendências.
    return servicos
      .filter((s) => s.ativo)
      .map((servico) => ({
        id: servico._id,
        nome: servico.nome,
        setor: servico.setor,
        equipamento: servico.equipamento,
        periodicidadeDias: servico.periodicidadeDias,
        tempoExecucao: servico.tempoExecucao,
        proximaExecucao: servico.proximaExecucao,
        executor: servico.executorPadrao,
        os: osPorServico[servico._id] || [],
      }))
      .sort((a, b) => b.os.length - a.os.length);
  }, [ordens, servicos]);

  const handleAtualizarStatus = async () => {
    if (isUpdating || isLancingPecas) return;
    const novaSituacao = dadosModal.situacao;
    const isAdmin = user?.funcoes?.includes("ADMIN");
    const isExecutor = user?.funcoes?.includes("EXECUTOR");
    const isSolicitanteLogado = user?.funcoes?.includes("SOLICITANTE");

    if (
      (novaSituacao === "EM PROCESSO" ||
        novaSituacao === "PRONTO PARA FINALIZAÇÃO") &&
      !isExecutor &&
      !isAdmin
    ) {
      return Swal.fire({
        ...swalConfig,
        title: "Acesso Negado",
        text: "Apenas técnicos podem atualizar o andamento desta OS.",
        icon: "error",
      });
    }
    if (
      novaSituacao === "CONCLUÍDO" &&
      !isAdmin &&
      !(isSolicitanteLogado || (isExecutor && osAtual?.tipo === "PREVENTIVA"))
    ) {
      return Swal.fire({
        ...swalConfig,
        title: "Acesso Negado",
        text: "A conclusão da OS deve ser feita pelo solicitante ou pelo executor em preventivas.",
        icon: "error",
      });
    }

    try {
      if (novaSituacao === "NAO_CONCLUIDO") {
        if (!dadosModal.motivoRejeicao?.trim()) {
          return Toast.fire({
            icon: "warning",
            title: "Informe o motivo da devolução!",
          });
        }
        const confirm = await Swal.fire({
          ...swalConfig,
          icon: "question",
          title: "Devolver ao executor?",
          text: "A OS voltará para 'EM PROCESSO' e o executor será notificado via WhatsApp.",
          showCancelButton: true,
          confirmButtonText: "Sim, devolver",
          cancelButtonText: "Cancelar",
          confirmButtonColor: "#ef4444",
        });
        if (!confirm.isConfirmed) return;
        const formData = new FormData();
        formData.append("situacao", "EM PROCESSO");
        formData.append("motivoRejeicao", dadosModal.motivoRejeicao);
        const respDevolucao = await useUpdateOs(osAtual._id, formData);
        setModalFechamentoAberto(false);
        setDadosModal({});
        setNumeroOSParaBuscar("");
        if (
          notif.abrirSeManual(respDevolucao, {
            titulo: `OS #${osAtual.numeroOS} devolvida 🔄`,
            subtitulo:
              "A OS voltou para execução. Avise o técnico e o solicitante pelos botões abaixo.",
          })
        ) {
          return;
        }
        Swal.fire({
          ...swalConfig,
          title: "OS Devolvida! 🔄",
          html: `<p>A OS <strong>#${osAtual.numeroOS}</strong> voltou para execução.</p>
         <p style="font-size:13px;color:#71717a;margin-top:10px">📲 <strong>${osAtual.executor}</strong> foi notificado via WhatsApp.</p>`,
          icon: "success",
          confirmButtonText: "Ok",
          confirmButtonColor: "#3b82f6",
        });
        return;
      }

      if (novaSituacao === "PRONTO PARA FINALIZAÇÃO") {
        const {
          pecasUtilizadas,
          tipoMDO,
          valorPecas,
          valorMaoDeObra,
          valorMaoDeObraExterna,
          dataPrevista,
          diagnostico,
        } = dadosModal;
        const valorMDOValido =
          tipoMDO === "Interna" ? valorMaoDeObra : valorMaoDeObraExterna;

        if (!etapaDiagnostico) {
          if (!pecasUtilizadas || !valorMDOValido) {
            return Toast.fire({
              icon: "warning",
              title: "Preencha Peças e MDO!",
            });
          }
          setEtapaDiagnostico(true);
          return;
        }

        if (!diagnostico?.trim()) {
          return Toast.fire({
            icon: "warning",
            title: "Preencha o diagnóstico do problema!",
          });
        }

        const mdoSelecionada = dadosModal.tipoMDO || tipoMDO;
        await useLancarPecas(osAtual.numeroOS, {
          peca: pecasUtilizadas,
          valorPeca: Number(valorPecas || 0),
          valorMaoDeObra:
            mdoSelecionada === "Interna" ? Number(valorMaoDeObra || 0) : 0,
          valorMaoDeObraExterna:
            mdoSelecionada === "Externa"
              ? Number(valorMaoDeObraExterna || 0)
              : 0,
        });
        const statusForm = new FormData();
        statusForm.append("situacao", novaSituacao);
        statusForm.append("executor", dadosModal.executor || osAtual.executor);
        statusForm.append("dataParaConcluir", new Date().toISOString());
        statusForm.append("pecasUtilizadas", pecasUtilizadas || "");
        statusForm.append("valorPecas", valorPecas || 0);
        statusForm.append("diagnostico", diagnostico.trim());
        if (tipoMDO === "Externa") {
          statusForm.append(
            "valorMaoDeObraExterna",
            valorMaoDeObraExterna || 0,
          );
          statusForm.append("valorMaoDeObra", 0);
        } else {
          statusForm.append("valorMaoDeObra", valorMaoDeObra || 0);
          statusForm.append("valorMaoDeObraExterna", 0);
        }
        if (dataPrevista) statusForm.append("dataPrevista", dataPrevista);
        const respPronto = await useUpdateOs(osAtual._id, statusForm);
        const abriuManualPronto = notif.abrirSeManual(respPronto, {
          titulo: `Custos lançados na OS #${osAtual.numeroOS} 💰`,
          subtitulo:
            "A OS aguarda a conferência do solicitante. Avise-o pelo botão abaixo.",
        });
        if (!abriuManualPronto) Swal.fire({
          ...swalConfig,
          title: "Custos Lançados! 💰",
          html: `<p>A OS agora aguarda a conferência do solicitante para ser finalizada.</p>
          <p style="font-size: 13px; color: #71717a; margin-top: 10px;">🤖 <strong>Automação EasyIce:</strong> O solicitante foi notificado.</p>`,
          icon: "success",
          confirmButtonText: "Entendido",
          confirmButtonColor: "#10b981",
        });
      } else {
        const formData = new FormData();
        Object.keys(dadosModal).forEach((key) => {
          const valor = dadosModal[key];
          if (valor instanceof File) {
            formData.append(key, valor);
          } else if (valor !== null && valor !== undefined) {
            if (typeof valor !== "object" || key === "dataPrevista") {
              formData.append(key, valor);
            }
          }
        });
        const respStatus = await useUpdateOs(osAtual._id, formData);
        const abriuManual = notif.abrirSeManual(respStatus, {
          titulo:
            novaSituacao === "CONCLUÍDO"
              ? `OS #${osAtual.numeroOS} finalizada ✅`
              : `OS #${osAtual.numeroOS} atualizada 👨‍🔧`,
          subtitulo:
            novaSituacao === "CONCLUÍDO"
              ? "A OS foi concluída. Copie o relatório para o grupo de fechamento."
              : "Status atualizado. Avise os envolvidos pelos botões abaixo.",
        });
        // Com envio manual, o modal de notificação substitui o alerta.
        if (abriuManual) {
          /* nada */
        } else if (novaSituacao === "CONCLUÍDO") {
          Swal.fire({
            ...swalConfig,
            title: "OS Finalizada! ✅",
            html: `<p>A OS <strong>#${osAtual.numeroOS}</strong> foi concluída e arquivada.</p>
            <p style="font-size: 13px; color: #71717a; margin-top: 10px;">🤖 <strong>Relatório Enviado</strong> via WhatsApp.</p>`,
            icon: "success",
            confirmButtonText: "Ótimo!",
            confirmButtonColor: "#10b981",
          });
        } else {
          Swal.fire({
            ...swalConfig,
            title: "OS em processo! 👨‍🔧",
            html: `<p>A OS <strong>#${osAtual.numeroOS}</strong> agora está em processo.</p>
            <p style="font-size: 13px; color: #71717a; margin-top: 10px;">🤖 <strong>Status Atualizado</strong> via WhatsApp.</p>`,
            icon: "success",
            confirmButtonText: "Ok, continuar",
            confirmButtonColor: "#3b82f6",
          });
        }
      }
      setModalFechamentoAberto(false);
      setDadosModal({});
      setNumeroOSParaBuscar("");
    } catch (err) {
      console.error("Erro no processamento:", err);
      Swal.fire({
        ...swalConfig,
        title: "Erro",
        text: err.response?.data?.erro || "Erro ao processar alteração.",
        icon: "error",
      });
    }
  };

  function abrirDetalhes(nome, tipo) {
    const isAdmin = user?.funcoes?.includes("ADMIN");
    const nomeLogado = user?.nome?.toUpperCase().trim();
    const filtradas = ordens.filter((os) => {
      const nomeSolicitanteOS = os.solicitante?.toUpperCase().trim();
      const nomeExecutorOS = os.executor?.toUpperCase().trim();
      const status = os.situacao?.toUpperCase().trim();
      const pertenceAoSelecionado =
        (tipo === "Executor" ? os.executor : os.solicitante) === nome;
      const isPendente = [
        "ABERTO",
        "EM ABERTO",
        "EM PROCESSO",
        "PRONTO PARA FINALIZAÇÃO",
      ].includes(status);

      let permissaoAcesso = isAdmin;
      if (!isAdmin) {
        if (tipo === "Executor")
          permissaoAcesso = nomeExecutorOS === nomeLogado;
        else permissaoAcesso = nomeSolicitanteOS === nomeLogado;
      }
      return pertenceAoSelecionado && isPendente && permissaoAcesso;
    });
    setOsFiltradas(filtradas);
    setExecutorNome(nome);
    setIsSolicitante(tipo);
    setModalExecutorAberto(true);
  }

  const prepararFechamento = () => {
    const osEncontrada = ordens.find((os) => os.numeroOS == numeroOSParaBuscar);
    if (!osEncontrada)
      return Toast.fire({ icon: "warning", title: "OS não encontrada!" });
    if (osEncontrada.situacao === "CONCLUÍDO")
      return Swal.fire({
        ...swalConfig,
        title: "Aviso",
        text: "Esta OS já está fechada!",
        icon: "info",
      });
    setOsAtual(osEncontrada);
    setDadosModal({
      ...osEncontrada,
      tipoMDO: osEncontrada.valorMaoDeObraExterna > 0 ? "Externa" : "Interna",
    });
    setIsModoFinalizacao(false);
    setModalFechamentoAberto(true);
  };

  const fieldsAbertura = [
    ...(isAdmin
      ? [
          {
            name: "tipo",
            label: "Tipo de OS",
            type: "select",
            options: [
              { label: "Corretiva", value: "CORRETIVA" },
              { label: "Preventiva", value: "PREVENTIVA" },
            ],
          },
        ]
      : []),
    {
      name: "setor",
      label: "Setor",
      type: "select",
      options: (opcoes.setores || []).map((s) => ({ label: s, value: s })),
      placeholder: !!dadosModal.equipamento
        ? "Setor fixado pelo equipamento"
        : "Selecione o setor...",
    },
    {
      name: "solicitante",
      label: "Solicitante",
      type: isAdmin ? "select" : "readonly",
      options: (opcoes.solicitantes || []).map((s) => ({ label: s, value: s })),
    },
    {
      name: "executor",
      label: "Executor",
      type: "select",
      options: (opcoes.executores || []).map((e) => ({ label: e, value: e })),
    },
    {
      name: "prioridade",
      label: "Prioridade",
      type: "select",
      options: (opcoes.prioridades || []).map((p) => ({ label: p, value: p })),
    },
    {
      name: "equipamento",
      label: "Equipamento",
      type: "popover",
      options: equipamentosDoSetor
        .sort((a, b) => parseInt(a.numero) - parseInt(b.numero))
        .map((eq) => ({
          label: `${eq.numero} - ${eq.nome}`,
          value: `${eq.nome} (Nº ${eq.numero})`,
          setor: eq.setor,
        })),
    },
    {
      name: "descricaoAbertura",
      label:
        dadosModal.tipo === "PREVENTIVA"
          ? "Descrição do Serviço"
          : "Descrição do Problema",
      type: "textarea",
    },
    ...(dadosModal.tipo === "PREVENTIVA"
      ? [
          {
            name: "nomeServico",
            label: "Nome do Serviço Recorrente",
            type: "text",
            placeholder: "Ex: Troca de óleo mensal - Câmara 01",
          },
          {
            name: "periodicidadeDias",
            label: "Repetir a cada (dias)",
            type: "number",
            placeholder: "Ex: 30",
          },
          {
            name: "tempoExecucao",
            label: "Tempo de Execução (dias)",
            type: "number",
            placeholder: "Ex: 5",
          },
        ]
      : []),
    { name: "arquivoAbertura", label: "Anexar Foto", type: "file" },
  ];

  useEffect(() => {
    if (dadosModal.equipamento) {
      const eqEncontrado = equipamentosDoSetor.find(
        (eq) => `${eq.nome} (Nº ${eq.numero})` === dadosModal.equipamento,
      );
      if (eqEncontrado?.setor && dadosModal.setor !== eqEncontrado.setor) {
        setDadosModal((prev) => ({ ...prev, setor: eqEncontrado.setor }));
      }
    }
  }, [dadosModal.equipamento, equipamentosDoSetor]);

  useEffect(() => {
    if (isModalOSOpen && !dadosModal.solicitante) {
      setDadosModal((prev) => ({ ...prev, solicitante: user?.nome }));
    }
  }, [isModalOSOpen, user]);

  const isDonoDaOS =
    user?.nome?.toUpperCase().trim() ===
    osAtual?.solicitante?.toUpperCase().trim();

  const fieldsFechamento = useMemo(() => {
    return [
      {
        name: "situacao",
        label: "O que deseja fazer?",
        type: "select",
        options: [
          ...(!isModoFinalizacao && (isExecutor || isAdmin)
            ? [
                ...(osAtual?.tipo !== "PREVENTIVA"
                  ? [{ label: "EM PROCESSO", value: "EM PROCESSO" }]
                  : []),
                ...(osAtual?.tipo === "PREVENTIVA"
                  ? [{ label: "Concluir", value: "CONCLUÍDO" }]
                  : [
                      {
                        label: "PRONTO PARA FINALIZAÇÃO",
                        value: "PRONTO PARA FINALIZAÇÃO",
                      },
                    ]),
              ]
            : []),
          ...(isModoFinalizacao && (isDonoDaOS || isAdmin)
            ? [
                { label: "Concluído", value: "CONCLUÍDO" },
                { label: "Não Concluído", value: "NAO_CONCLUIDO" },
              ]
            : []),
        ],
      },
      ...(!isModoFinalizacao
        ? [
            {
              name: "executor",
              label: "Técnico Responsável",
              type: "select",
              options: (opcoes.executores || []).map((e) => ({
                label: e,
                value: e,
              })),
            },
          ]
        : []),
      ...(dadosModal.situacao === "EM PROCESSO"
        ? [
            {
              name: "descricaoProcesso",
              label: "Andamento / Observações Técnicas",
              type: "textarea",
            },
            {
              name: "dataPrevista",
              label: "Data Prevista de Entrega",
              type: "date",
            },
          ]
        : []),
      ...(dadosModal.situacao === "PRONTO PARA FINALIZAÇÃO" &&
      etapaDiagnostico
        ? [
            {
              name: "diagnostico",
              label: "Descrição do Problema (diagnóstico — obrigatório)",
              type: "textarea",
              placeholder:
                "Descreva o diagnóstico do problema encontrado...",
            },
          ]
        : dadosModal.situacao === "PRONTO PARA FINALIZAÇÃO"
          ? [
              {
                name: "pecasUtilizadas",
                label: "Peças Utilizadas",
                type: "text",
              },
              {
                name: "valorPecas",
                label: "Valor Total das Peças (R$)",
                type: "number",
              },
              {
                name: "tipoMDO",
                label: "Tipo de Mão de Obra",
                type: "select",
                options: [
                  { label: "Interna", value: "Interna" },
                  { label: "Externa", value: "Externa" },
                ],
              },
              {
                name:
                  (dadosModal.tipoMDO || tipoMDO) === "Externa"
                    ? "valorMaoDeObraExterna"
                    : "valorMaoDeObra",
                label:
                  (dadosModal.tipoMDO || tipoMDO) === "Externa"
                    ? "Valor MDO Externa (R$)"
                    : "Valor MDO Interna (R$)",
                type: "number",
              },
            ]
          : []),
      ...(dadosModal.situacao === "CONCLUÍDO"
        ? [
            {
              name: "descricaoFechamento",
              label: "Relatório de Conferência",
              type: "textarea",
            },
            {
              name: "arquivoFechamento",
              label: "Foto do Equipamento",
              type: "file",
            },
          ]
        : []),
      ...(dadosModal.situacao === "NAO_CONCLUIDO"
        ? [
            {
              name: "motivoRejeicao",
              label: "⚠️ Motivo da Devolução (obrigatório)",
              type: "textarea",
              placeholder: "Descreva o que não foi feito corretamente...",
            },
          ]
        : []),
    ];
  }, [
    dadosModal.situacao,
    dadosModal.tipoMDO,
    opcoes,
    isModoFinalizacao,
    isExecutor,
    isAdmin,
    isDonoDaOS,
    osAtual,
    etapaDiagnostico,
  ]);

  const ossParaProcessar = useMemo(() => {
    if (isAdmin) return ordens;
    const nomeUser = user?.nome?.toUpperCase().trim();
    return ordens.filter((os) => {
      const nomeSolicitante = os.solicitante?.toUpperCase().trim();
      const nomeExecutor = os.executor?.toUpperCase().trim();
      return nomeSolicitante === nomeUser || nomeExecutor === nomeUser;
    });
  }, [ordens, user, isAdmin]);

  const resumoGeral = useMemo(() => {
    const pendentes = ordens.filter(isOSPendente);

    return {
      aberto: ordens.filter((os) =>
        ["ABERTO", "EM ABERTO"].includes(os.situacao?.toUpperCase().trim()),
      ).length,
      processo: ordens.filter(
        (os) => os.situacao?.toUpperCase().trim() === "EM PROCESSO",
      ).length,
      pronto: ordens.filter(
        (os) =>
          os.situacao?.toUpperCase().trim() === "PRONTO PARA FINALIZAÇÃO",
      ).length,
      total: pendentes.length,
      preventivasAberto: ordens.filter(
        (os) =>
          ["ABERTO", "EM ABERTO"].includes(os.situacao?.toUpperCase().trim()) &&
          os.tipo === "PREVENTIVA",
      ).length,
    };
  }, [ordens]);
  const abrirDetalhesPreventivas = () => {
    const lista = ordens.filter(
      (os) =>
        ["ABERTO", "EM ABERTO"].includes(os.situacao?.toUpperCase().trim()) &&
        os.tipo === "PREVENTIVA",
    );
    setDadosModalResumo({
      title: "OS's Preventivas Aguardando Execução",
      lista,
    });
    setIsModalResumoOpen(true);
  };
  const rankingSolicitantesFiltrado = useMemo(() => {
    const nomeUser = user?.nome?.toUpperCase().trim();
    const agrupado = ossParaProcessar.reduce((acc, os) => {
      const nomeSolicitante = os.solicitante || "Sem Nome";
      const nomeSolicitanteUpper = nomeSolicitante.toUpperCase().trim();
      if (!isAdmin && nomeSolicitanteUpper !== nomeUser) return acc;
      if (!acc[nomeSolicitante])
        acc[nomeSolicitante] = {
          nome: nomeSolicitante,
          aberto: 0,
          processo: 0,
          pronto: 0,
        };
      const status = os.situacao?.toUpperCase().trim();
      if (status === "ABERTO" || status === "EM ABERTO") {
        acc[nomeSolicitante].aberto++;
      }
      if (status === "EM PROCESSO") acc[nomeSolicitante].processo++;
      if (status === "PRONTO PARA FINALIZAÇÃO") acc[nomeSolicitante].pronto++;
      return acc;
    }, {});
    return Object.values(agrupado)
      .filter((item) => item.aberto + item.processo + item.pronto > 0)
      .sort(
        (a, b) =>
          b.aberto + b.processo + b.pronto - (a.aberto + a.processo + a.pronto),
      );
  }, [ossParaProcessar, user, isAdmin]);

  const rankingExecutoresFiltrado = useMemo(() => {
    const nomeUser = user?.nome?.toUpperCase().trim();
    const agrupado = {};
    ossParaProcessar.forEach((os) => {
      const nomeExec = os.executor?.trim();
      if (!nomeExec) return;
      if (!isAdmin && nomeExec.toUpperCase().trim() !== nomeUser) return;
      const status = os.situacao?.toUpperCase().trim();
      const isPendente = [
        "ABERTO",
        "EM ABERTO",
        "EM PROCESSO",
        "PRONTO PARA FINALIZAÇÃO",
      ].includes(status);
      if (!isPendente) return;
      if (!agrupado[nomeExec])
        agrupado[nomeExec] = {
          nome: nomeExec,
          aberto: 0,
          processo: 0,
          pronto: 0,
        };
      if (status === "ABERTO" || status === "EM ABERTO") {
        agrupado[nomeExec].aberto++;
      }
      if (status === "EM PROCESSO") agrupado[nomeExec].processo++;
      if (status === "PRONTO PARA FINALIZAÇÃO") agrupado[nomeExec].pronto++;
    });
    return Object.values(agrupado).filter(
      (item) => item.aberto + item.processo + item.pronto > 0,
    );
  }, [ossParaProcessar, user, isAdmin]);

  const renderCardSolicitantes = (titulo) => (
    <S.Card>
      <h3>{titulo}</h3>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          marginBottom: "15px",
        }}
      >
        <small style={{ color: "#ef4444" }}>● Aberto</small>
        <small style={{ color: "#3b82f6" }}>● Em Processo</small>
        <small style={{ color: "#22c55e" }}>● Pronto para finalizar</small>
      </div>
      <S.RankingWrapper>
        {rankingSolicitantesFiltrado.map((item, idx) => (
          <S.RankingItem
            key={item.nome}
            onClick={() => abrirDetalhes(item.nome, "Solicitante")}
          >
            <span className="nome">
              {idx + 1}º {item.nome}
            </span>
            <div style={{ display: "flex", gap: "6px" }}>
              <S.Badge color="#ef4444">{item.aberto || 0}</S.Badge>
              <S.Badge color="#3b82f6">{item.processo || 0}</S.Badge>
              <S.Badge color="#22c55e">{item.pronto || 0}</S.Badge>
            </div>
          </S.RankingItem>
        ))}
      </S.RankingWrapper>
    </S.Card>
  );

  const renderCardExecutores = (titulo) => (
    <S.Card>
      <h3>{titulo}</h3>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          marginBottom: "15px",
        }}
      >
        <small style={{ color: "#ef4444" }}>● Aberto</small>
        <small style={{ color: "#3b82f6" }}>● Em Processo</small>
        <small style={{ color: "#22c55e" }}>● Pronto para finalizar</small>
      </div>
      <S.RankingWrapper>
        {rankingExecutoresFiltrado.map((item, idx) => (
          <S.RankingItem
            key={item.nome}
            onClick={() => abrirDetalhes(item.nome, "Executor")}
          >
            <span className="nome">
              {idx + 1}º {item.nome}
            </span>
            <div style={{ display: "flex", gap: "6px" }}>
              <S.Badge color="#ef4444">{item.aberto || 0}</S.Badge>
              <S.Badge color="#3b82f6">{item.processo || 0}</S.Badge>
              <S.Badge color="#22c55e">{item.pronto || 0}</S.Badge>
            </div>
          </S.RankingItem>
        ))}
      </S.RankingWrapper>
    </S.Card>
  );

  return (
    <div style={{ backgroundColor: "#09090b", minHeight: "100vh" }}>
      {(isNavigating || loading) && (
        <LoadingScreen message="Sincronizando base de dados..." />
      )}
      <MenuGlobal />
      <S.HomeContainer>
        {(isSolicitanteLogado || isExecutor || isAdmin) && (
          <S.Card
            style={{ maxWidth: "100%", flex: "1 1 100%", height: "auto" }}
          >
            <h3>Visão Geral do Sistema</h3>
            <p
              style={{
                color: "#71717a",
                fontSize: "12px",
                marginBottom: "16px",
              }}
            >
              Total de OS's pendentes no momento
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <S.ResumoItem
                color="#ef4444"
                onClick={() => abrirDetalhesResumo("EM ABERTO")}
                style={{ cursor: "pointer" }}
              >
                <span className="count">{resumoGeral.aberto}</span>
                <span className="label">Em Aberto</span>
              </S.ResumoItem>

              <S.ResumoItem
                color="#3b82f6"
                onClick={() => abrirDetalhesResumo("EM PROCESSO")}
                style={{ cursor: "pointer" }}
              >
                <span className="count">{resumoGeral.processo}</span>
                <span className="label">Em Processo</span>
              </S.ResumoItem>
              <S.ResumoItem
                color="#22c55e"
                onClick={() => abrirDetalhesResumo("PRONTO PARA FINALIZAÇÃO")}
                style={{ cursor: "pointer" }}
              >
                <span className="count">{resumoGeral.pronto}</span>
                <span className="label">Prontas p/ Finalizar</span>
              </S.ResumoItem>
              <S.ResumoItem
                color="#a855f7"
                onClick={() => abrirDetalhesResumo("TOTAL")}
                style={{ cursor: "pointer" }}
              >
                <span className="count">{resumoGeral.total}</span>
                <span className="label">Total Pendente</span>
              </S.ResumoItem>
              {(isAdmin || resumoGeral.preventivasAberto > 0) && (
                <S.ResumoItem
                  color="#06b6d4"
                  onClick={abrirDetalhesPreventivas}
                  style={{ cursor: "pointer" }}
                >
                  <span className="count">{resumoGeral.preventivasAberto}</span>
                  <span className="label">Preventivas Abertas</span>
                </S.ResumoItem>
              )}
              {(isAdmin || osAtrasadas.length > 0) && (
                <S.ResumoItem
                  color="#f59e0b"
                  onClick={abrirDetalhesAtrasadas}
                  style={{ cursor: "pointer" }}
                >
                  <span className="count">{osAtrasadas.length}</span>
                  <span className="label">Preventivas Atrasadas</span>
                </S.ResumoItem>
              )}
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsResumoPendentesOpen(true)}
                style={{
                  marginTop: "16px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "9px 14px",
                  borderRadius: "8px",
                  border: "1px solid rgba(59, 130, 246, 0.3)",
                  background: "rgba(59, 130, 246, 0.1)",
                  color: "#93c5fd",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
                title="Gera uma mensagem única com as OS pendentes para colar no grupo"
              >
                📋 Resumo de pendentes para o grupo
              </button>
            )}
          </S.Card>
        )}

        {(isAdmin || isExecutor) && preventivosAgrupados.length > 0 && (
            <S.Card
              style={{ maxWidth: "100%", flex: "1 1 100%", overflow: "hidden" }}
            >
              <h3 style={{ marginBottom: "16px" }}>Manutenções Preventivas</h3>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  maxHeight: "420px",
                  overflowY: "auto",
                  paddingRight: "4px",
                }}
              >
                {preventivosAgrupados
                  .map((grupo) => {
                    const isExpanded = expandedServico === grupo.id;
                    const pendentes = grupo.os.filter(
                      (o) => o.situacao === "EM ABERTO",
                    ).length;
                    const concluidas = grupo.os.filter(
                      (o) => o.situacao === "CONCLUÍDO",
                    ).length;

                    return (
                      <div key={grupo.id}>
                        <div
                          onClick={() =>
                            setExpandedServico(isExpanded ? null : grupo.id)
                          }
                          style={{
                            background: "#18181b",
                            border: `1px solid ${
                              isExpanded ? "#3b82f6" : "#27272a"
                            }`,
                            borderRadius: isExpanded ? "10px 10px 0 0" : "10px",
                            padding: "14px 18px",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "12px",
                            transition: "border-color 0.2s",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "3px",
                              flex: 1,
                              minWidth: 0,
                            }}
                          >
                            <strong
                              style={{
                                fontSize: "14px",
                                color: "#fafafa",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {grupo.nome}
                            </strong>
                            <span
                              style={{ fontSize: "12px", color: "#71717a" }}
                            >
                              {grupo.setor} • {grupo.equipamento}
                              {grupo.periodicidadeDias &&
                                ` • A cada ${grupo.periodicidadeDias} dias`}
                              {grupo.tempoExecucao &&
                                ` • Exec: ${grupo.tempoExecucao}d`}
                            </span>
                            <span
                              style={{ fontSize: "11px", color: "#71717a" }}
                            >
                              Executor: {grupo.executor || "Não definido"}
                            </span>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              gap: "6px",
                              alignItems: "center",
                              flexShrink: 0,
                            }}
                          >
                            {pendentes > 0 ? (
                              <span
                                style={{
                                  background: "rgba(245,158,11,0.1)",
                                  color: "#f59e0b",
                                  fontSize: "11px",
                                  fontWeight: 600,
                                  padding: "3px 8px",
                                  borderRadius: "999px",
                                }}
                              >
                                {pendentes} pendente{pendentes !== 1 ? "s" : ""}
                              </span>
                            ) : (
                              grupo.proximaExecucao && (
                                <span
                                  style={{
                                    background: "rgba(113,113,122,0.15)",
                                    color: "#a1a1aa",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                    padding: "3px 8px",
                                    borderRadius: "999px",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  Próxima:{" "}
                                  {new Date(
                                    grupo.proximaExecucao,
                                  ).toLocaleDateString("pt-BR")}
                                </span>
                              )
                            )}
                            <span
                              style={{
                                background: "rgba(16,185,129,0.1)",
                                color: "#10b981",
                                fontSize: "11px",
                                fontWeight: 600,
                                padding: "3px 8px",
                                borderRadius: "999px",
                              }}
                            >
                              {concluidas} concluída
                              {concluidas !== 1 ? "s" : ""}
                            </span>
                            <span
                              style={{
                                color: "#71717a",
                                fontSize: "16px",
                                marginLeft: "4px",
                              }}
                            >
                              {isExpanded ? "▲" : "▼"}
                            </span>
                          </div>
                        </div>

                        {isExpanded && (
                          <div
                            style={{
                              background: "#111113",
                              border: "1px solid #3b82f6",
                              borderTop: "none",
                              borderRadius: "0 0 10px 10px",
                              width: "100%",
                            }}
                          >
                            <div
                              style={{
                                overflowX: "auto",
                                overflowY: "auto",
                                maxHeight: "300px",
                              }}
                            >
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    "70px 1fr 100px 100px 110px 110px",
                                  padding: "8px 16px",
                                  borderBottom: "1px solid #27272a",
                                  fontSize: "11px",
                                  fontWeight: 600,
                                  color: "#71717a",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.05em",
                                  minWidth: "580px",
                                }}
                              >
                                <span>#OS</span>
                                <span>Descrição</span>
                                <span>Abertura</span>
                                <span>Fechamento</span>
                                <span>Prazo</span>
                                <span>Status</span>
                              </div>

                              {/* Linhas */}
                              {grupo.os
                                .sort(
                                  (a, b) =>
                                    new Date(b.dataAbertura) -
                                    new Date(a.dataAbertura),
                                )
                                .map((os) => {
                                  const statusColor = {
                                    "EM ABERTO": {
                                      bg: "rgba(59,130,246,0.1)",
                                      text: "#3b82f6",
                                    },
                                    CONCLUÍDO: {
                                      bg: "rgba(16,185,129,0.1)",
                                      text: "#10b981",
                                    },
                                  }[os.situacao] ?? {
                                    bg: "rgba(113,113,122,0.1)",
                                    text: "#71717a",
                                  };

                                  const renderPrazo = () => {
                                    if (os.situacao !== "EM ABERTO") {
                                      return (
                                        <span style={{ color: "#71717a" }}>
                                          —
                                        </span>
                                      );
                                    }
                                    if (os.atrasada) {
                                      return (
                                        <span
                                          style={{
                                            color: "#ef4444",
                                            fontWeight: 600,
                                          }}
                                        >
                                          Atrasada
                                        </span>
                                      );
                                    }
                                    return (
                                      <span
                                        style={{
                                          color: "#10b981",
                                          fontWeight: 600,
                                        }}
                                      >
                                        Hoje
                                      </span>
                                    );
                                  };

                                  return (
                                    <div
                                      key={os._id}
                                      style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                          "70px 1fr 100px 100px 110px 110px",
                                        padding: "10px 16px",
                                        borderBottom: "1px solid #1c1c1f",
                                        fontSize: "13px",
                                        alignItems: "center",
                                        minWidth: "580px",
                                      }}
                                    >
                                      <span
                                        style={{
                                          fontWeight: 700,
                                          color: "#a1a1aa",
                                        }}
                                      >
                                        #{os.numeroOS}
                                      </span>
                                      <span
                                        style={{
                                          color: "#fafafa",
                                          overflow: "hidden",
                                          textOverflow: "ellipsis",
                                          whiteSpace: "nowrap",
                                        }}
                                      >
                                        {os.descricaoAbertura}
                                      </span>
                                      <span
                                        style={{
                                          color: "#71717a",
                                          fontSize: "12px",
                                        }}
                                      >
                                        {os.dataAbertura
                                          ? new Date(
                                              os.dataAbertura,
                                            ).toLocaleDateString("pt-BR")
                                          : "—"}
                                      </span>
                                      <span
                                        style={{
                                          color: "#71717a",
                                          fontSize: "12px",
                                        }}
                                      >
                                        {os.dataFechamento
                                          ? new Date(
                                              os.dataFechamento,
                                            ).toLocaleDateString("pt-BR")
                                          : "—"}
                                      </span>
                                      <span style={{ fontSize: "12px" }}>
                                        {renderPrazo()}
                                      </span>
                                      {/* ✅ novo */}
                                      <span
                                        style={{
                                          background: statusColor.bg,
                                          color: statusColor.text,
                                          fontSize: "10px",
                                          fontWeight: 600,
                                          padding: "3px 6px",
                                          borderRadius: "999px",
                                          whiteSpace: "nowrap",
                                          display: "inline-block",
                                        }}
                                      >
                                        {os.situacao}
                                      </span>
                                    </div>
                                  );
                                })}

                              {grupo.os.length === 0 && (
                                <div
                                  style={{
                                    padding: "16px",
                                    textAlign: "center",
                                    color: "#71717a",
                                    fontSize: "13px",
                                  }}
                                >
                                  Nenhuma OS em aberto no momento — a próxima
                                  será criada automaticamente na data
                                  agendada.
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </S.Card>
          )}

        {!isAdmin && minhasRotinasPendentes.length > 0 && (
          <S.AlertSection>
            {servicos.filter((s) => s.ativo).length === 0 ? null : (
              <S.GridAlertas>
                {minhasRotinasPendentes.map((rotina) => {
                  const dias = calcularDiasRestantes(rotina.proximaExecucao);
                  return (
                    <S.AlertaCard key={rotina._id} isVencido={dias <= 0}>
                      <div className="info">
                        <div className="icon-box">
                          <Calendar size={20} />
                        </div>
                        <div>
                          <h4>{rotina.nome}</h4>
                          <p>
                            {rotina.setor} • {rotina.equipamento} • a cada{" "}
                            {rotina.periodicidadeDias} dias
                          </p>
                          <p
                            style={{
                              fontSize: "11px",
                              color: "#71717a",
                              marginTop: "2px",
                            }}
                          >
                            Executor: {rotina.executorPadrao}
                            {rotina.tempoExecucao &&
                              ` • Exec: ${rotina.tempoExecucao} dia(s)`}
                          </p>
                          <div style={{ marginTop: "8px" }}>
                            <span className="status-dia">
                              {dias === 0
                                ? "⚠️ OS será criada hoje!"
                                : dias < 0
                                  ? `🚨 Atrasado — OS será criada no próximo ciclo`
                                  : `⏳ Próxima OS em ${dias} dia${
                                      dias > 1 ? "s" : ""
                                    }`}
                            </span>
                            {rotina.ultimaExecucao && (
                              <span
                                style={{
                                  display: "block",
                                  fontSize: "10px",
                                  color: "#71717a",
                                  marginTop: "4px",
                                }}
                              >
                                Última execução:{" "}
                                {new Date(
                                  rotina.ultimaExecucao,
                                ).toLocaleDateString("pt-BR")}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: "11px",
                          color:
                            dias <= 0
                              ? "#ef4444"
                              : dias <= 3
                                ? "#f59e0b"
                                : "#10b981",
                          fontWeight: 600,
                          background:
                            dias <= 0
                              ? "rgba(239,68,68,0.1)"
                              : dias <= 3
                                ? "rgba(245,158,11,0.1)"
                                : "rgba(16,185,129,0.1)",
                          padding: "4px 10px",
                          borderRadius: "999px",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {dias <= 0
                          ? "🤖 Automático"
                          : `📅 ${new Date(
                              rotina.proximaExecucao,
                            ).toLocaleDateString("pt-BR")}`}
                      </span>
                    </S.AlertaCard>
                  );
                })}
              </S.GridAlertas>
            )}
          </S.AlertSection>
        )}

        {(isSolicitanteLogado || isAdmin) && (
          <S.Card>
            <h3>Abrir Nova OS</h3>
            <p>PRÓXIMA OS DISPONÍVEL:</p>
            <S.ProximaOS>#{nextNumber || "..."}</S.ProximaOS>
            <S.CardActionWrapper>
              <S.BotaoCard
                onClick={() => {
                  setDadosModal({});
                  setIsModalOSOpen(true);
                }}
              >
                Abrir Nova OS
              </S.BotaoCard>
            </S.CardActionWrapper>
          </S.Card>
        )}

        {isAdmin ? (
          <>
            {renderCardSolicitantes("Pendências por Solicitante")}
            {renderCardExecutores("Pendências por Executor")}
          </>
        ) : (
          <>
            {isExecutor && isSolicitanteLogado && (
              <>
                {renderCardExecutores("Minhas pendências como executor")}
                {renderCardSolicitantes("Minhas pendências como solicitante")}
              </>
            )}
            {isExecutor && !isSolicitanteLogado && (
              <>
                {renderCardExecutores("Minhas pendências")}
                {renderCardSolicitantes(
                  "Solicitantes referentes as minhas OS's",
                )}
              </>
            )}
            {isSolicitanteLogado && !isExecutor && (
              <>
                {renderCardSolicitantes("Minhas pendências")}
                {renderCardExecutores("Executores referentes as minhas OS's")}
              </>
            )}
          </>
        )}

        <ModalDashboard
          isOpen={isModalResumoOpen}
          onClose={() => setIsModalResumoOpen(false)}
          title={dadosModalResumo.title}
          ordensFiltradas={dadosModalResumo.lista}
        />
        <ModalBase
          isOpen={isModalOSOpen}
          onClose={() => setIsModalOSOpen(false)}
          title="Nova OS"
          fields={fieldsAbertura}
          data={dadosModal}
          setData={setDadosModal}
          onSubmit={handleCriar}
          isLoading={isCreating}
        />
        <ModalBase
          key={`modal-fechamento-${osAtual?._id}`}
          isOpen={modalFechamentoAberto}
          onClose={() => {
            setModalFechamentoAberto(false);
            setEtapaDiagnostico(false);
          }}
          title={`OS #${osAtual?.numeroOS}`}
          subtitle={
            osAtual
              ? dadosModal.situacao === "PRONTO PARA FINALIZAÇÃO" &&
                etapaDiagnostico
                ? "Etapa 2/2 — Diagnóstico do problema"
                : `Solicitante: ${osAtual.solicitante} | Setor: ${osAtual.setor}`
              : ""
          }
          fields={fieldsFechamento}
          data={dadosModal}
          setData={setDadosModal}
          onSubmit={handleAtualizarStatus}
          disableSubmit={
            (dadosModal.situacao === "CONCLUÍDO" &&
              (!dadosModal.descricaoFechamento ||
                !dadosModal.arquivoFechamento)) ||
            (dadosModal.situacao === "PRONTO PARA FINALIZAÇÃO" &&
              etapaDiagnostico &&
              !dadosModal.diagnostico?.trim())
          }
          isLoading={isUpdating}
        />
        <ModalExecutor
          isOpen={modalExecutorAberto}
          onClose={() => setModalExecutorAberto(false)}
          title={`Pendências: ${executorNome}`}
          data={osFiltradas}
          status={isSolicitante}
          onNotificar={notif.abrirDaOS}
          onFinalizar={(os) => {
            const isAdmin = user?.funcoes?.includes("ADMIN");
            const isExecutorLogado = user?.funcoes?.includes("EXECUTOR");
            const isDonoDaOS =
              user?.nome?.toUpperCase().trim() ===
              os.solicitante?.toUpperCase().trim();

            if (isSolicitante === "Executor" && (isExecutorLogado || isAdmin)) {
              setOsAtual(os);
              setDadosModal({ ...os });
              setIsModoFinalizacao(false);
              setModalExecutorAberto(false);
              setTimeout(() => setModalFechamentoAberto(true), 150);
              return;
            }
            if (isSolicitante === "Solicitante" || isDonoDaOS || isAdmin) {
              if (!isDonoDaOS && !isAdmin) {
                return Swal.fire({
                  ...swalConfig,
                  title: "Acesso Restrito",
                  text: "Apenas o solicitante ou gestor pode finalizar esta OS.",
                  icon: "info",
                });
              }
              setOsAtual(os);
              setDadosModal({
                ...os,
                situacao: "CONCLUÍDO",
                descricaoFechamento: "",
                arquivoFechamento: null,
              });
              setIsModoFinalizacao(true);
              setModalExecutorAberto(false);
              setTimeout(() => setModalFechamentoAberto(true), 150);
            }
          }}
        />
      </S.HomeContainer>

      <NotificacaoManualModal {...notif.modalProps} />
      <ResumoPendentesModal
        isOpen={isResumoPendentesOpen}
        onClose={() => setIsResumoPendentesOpen(false)}
      />
    </div>
  );
}
