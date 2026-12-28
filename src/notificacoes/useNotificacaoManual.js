import { useCallback, useState } from "react";
import api from "../services/api";
import { precisaEnvioManual } from "./canalManual";

/**
 * Estado do modal de envio manual. Uso:
 *
 *   const notif = useNotificacaoManual();
 *   ...
 *   if (notif.abrirSeManual(resposta, { titulo })) return; // abriu o modal
 *   ...
 *   <NotificacaoManualModal {...notif.modalProps} />
 */
export function useNotificacaoManual() {
  const [estado, setEstado] = useState({
    isOpen: false,
    titulo: "",
    subtitulo: "",
    notificacoes: [],
    carregando: false,
  });

  const fechar = useCallback(
    () => setEstado((e) => ({ ...e, isOpen: false })),
    [],
  );

  /** Abre o modal com a resposta da API se o canal for manual. */
  const abrirSeManual = useCallback((resposta, { titulo, subtitulo } = {}) => {
    if (!precisaEnvioManual(resposta)) return false;
    setEstado({
      isOpen: true,
      titulo: titulo || "Avisar manualmente",
      subtitulo,
      notificacoes: resposta.notificacoes,
      carregando: false,
    });
    return true;
  }, []);

  /** Busca as mensagens da situação atual da OS (reenvio manual). */
  const abrirDaOS = useCallback(async (os) => {
    setEstado({
      isOpen: true,
      titulo: `Enviar OS #${os.numeroOS}`,
      subtitulo:
        "Mensagens da situação atual e da abertura da OS. Copie para o grupo ou abra a conversa com os envolvidos.",
      notificacoes: [],
      carregando: true,
    });
    try {
      const { data } = await api.get(`/os/${os._id}/notificacoes`);
      setEstado((e) => ({
        ...e,
        notificacoes: data.notificacoes || [],
        carregando: false,
      }));
    } catch (err) {
      console.error("Erro ao montar notificações da OS:", err);
      setEstado((e) => ({
        ...e,
        carregando: false,
        subtitulo:
          err.response?.data?.erro || "Não foi possível montar as mensagens.",
      }));
    }
  }, []);

  return {
    abrirSeManual,
    abrirDaOS,
    fechar,
    modalProps: { ...estado, onClose: fechar },
  };
}
