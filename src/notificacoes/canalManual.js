/**
 * Canal manual de notificações (contingência sem disparo automático).
 *
 * O backend monta as mensagens (texto + destinos) e não envia nada; aqui só
 * ficam as ações que o usuário executa: copiar o texto e abrir a conversa no
 * WhatsApp. Quando a plataforma definitiva entrar, os componentes continuam
 * recebendo as mesmas notificações — só muda o canal.
 */

/** Copia texto para a área de transferência, com fallback para HTTP/iOS antigo. */
export async function copiarTexto(texto) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch {
    // cai no fallback abaixo
  }

  const area = document.createElement("textarea");
  area.value = texto;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

/**
 * Link wa.me com a mensagem preenchida. Sem telefone, abre o WhatsApp para
 * o usuário escolher o contato.
 */
export function linkWhatsApp(telefone, texto) {
  const numero = String(telefone || "").replace(/\D/g, "");
  const msg = encodeURIComponent(texto || "");
  return numero
    ? `https://wa.me/${numero}?text=${msg}`
    : `https://wa.me/?text=${msg}`;
}

export function abrirWhatsApp(telefone, texto) {
  window.open(linkWhatsApp(telefone, texto), "_blank", "noopener");
}

const PAPEIS = {
  EXECUTOR: "Técnico",
  SOLICITANTE: "Solicitante",
};

export const rotuloPapel = (papel) => PAPEIS[papel] || "Contato";

/** true quando as notificações precisam ser enviadas à mão pelo usuário. */
export const precisaEnvioManual = (resposta) =>
  resposta?.canalNotificacao === "manual" &&
  Array.isArray(resposta?.notificacoes) &&
  resposta.notificacoes.length > 0;
