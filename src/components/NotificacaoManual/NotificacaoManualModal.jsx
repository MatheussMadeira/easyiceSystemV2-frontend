import React, { useState } from "react";
import { Copy, MessageCircle, Check, Users } from "lucide-react";
import * as S from "./styles";
import {
  copiarTexto,
  abrirWhatsApp,
  rotuloPapel,
} from "../../notificacoes/canalManual";

/**
 * Mostra notificações prontas (montadas pelo backend) e as ações de envio
 * manual: copiar para o grupo e abrir a conversa com cada pessoa via wa.me.
 *
 * `notificacoes` tem o formato de backend/src/notificacoes/index.js.
 */
// Referência estável: um `[]` novo a cada render dispararia o efeito em loop.
const VAZIO = [];

export default function NotificacaoManualModal({
  isOpen,
  onClose,
  titulo = "Enviar notificação",
  subtitulo,
  notificacoes = VAZIO,
  carregando = false,
}) {
  // Marca o que já foi copiado/aberto, para o usuário não se perder.
  // As marcas valem para a lista atual; uma lista nova começa zerada.
  const [marcas, setMarcas] = useState({ lista: null, feitos: {} });
  const feitos = marcas.lista === notificacoes ? marcas.feitos : {};

  if (!isOpen) return null;

  const marcar = (chave) =>
    setMarcas({ lista: notificacoes, feitos: { ...feitos, [chave]: true } });

  const copiar = async (chave, texto) => {
    if (await copiarTexto(texto)) marcar(chave);
  };

  const abrir = (chave, telefone, texto) => {
    abrirWhatsApp(telefone, texto);
    marcar(chave);
  };

  return (
    <S.Overlay onClick={onClose}>
      <S.Container onClick={(e) => e.stopPropagation()}>
        <S.Header>
          <div>
            <h2>{titulo}</h2>
            <p>
              {subtitulo ||
                "O envio automático está desligado. Copie a mensagem para o grupo ou abra a conversa com cada pessoa."}
            </p>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Fechar">
            &times;
          </button>
        </S.Header>

        <S.Body>
          {carregando && <S.Aviso>Montando mensagens...</S.Aviso>}

          {!carregando && notificacoes.length === 0 && (
            <S.Aviso>Nenhuma mensagem para esta OS no momento.</S.Aviso>
          )}

          {notificacoes.map((n, i) => {
            const base = `${n.evento}-${i}`;
            const grupos = n.destinos.filter((d) => d.tipo === "GRUPO");
            const pessoas = n.destinos.filter((d) => d.tipo === "PESSOA");

            return (
              <S.Bloco key={base}>
                <h3>{n.titulo}</h3>
                <S.Preview>{n.texto}</S.Preview>

                <S.Acoes>
                  {grupos.map((g) => {
                    const chave = `${base}-grupo-${g.grupo}`;
                    return (
                      <S.BotaoAcao
                        key={chave}
                        $tipo="grupo"
                        $feito={feitos[chave]}
                        onClick={() => copiar(chave, n.texto)}
                        title={`Copia o texto para colar no ${g.rotulo}`}
                      >
                        {feitos[chave] ? <Check size={15} /> : <Users size={15} />}
                        {feitos[chave]
                          ? "Copiado!"
                          : `Copiar para o ${g.rotulo}`}
                      </S.BotaoAcao>
                    );
                  })}

                  {pessoas.map((p) => {
                    const chave = `${base}-pessoa-${p.papel}-${p.nome}`;
                    return (
                      <S.BotaoAcao
                        key={chave}
                        $tipo="whatsapp"
                        $feito={feitos[chave]}
                        onClick={() => abrir(chave, p.telefone, n.texto)}
                        title={
                          p.telefone
                            ? `Abre o WhatsApp com ${p.nome} e a mensagem preenchida`
                            : `${p.nome} não tem WhatsApp cadastrado — você escolhe o contato`
                        }
                      >
                        {feitos[chave] ? (
                          <Check size={15} />
                        ) : (
                          <MessageCircle size={15} />
                        )}
                        Enviar p/ {rotuloPapel(p.papel)} ({p.nome})
                        {!p.telefone && " · sem número"}
                      </S.BotaoAcao>
                    );
                  })}

                  {grupos.length === 0 && (
                    <S.BotaoAcao
                      $feito={feitos[`${base}-copia`]}
                      onClick={() => copiar(`${base}-copia`, n.texto)}
                    >
                      {feitos[`${base}-copia`] ? (
                        <Check size={15} />
                      ) : (
                        <Copy size={15} />
                      )}
                      {feitos[`${base}-copia`] ? "Copiado!" : "Copiar texto"}
                    </S.BotaoAcao>
                  )}
                </S.Acoes>
              </S.Bloco>
            );
          })}
        </S.Body>

        <S.Footer>
          <S.BotaoFechar onClick={onClose}>Concluir</S.BotaoFechar>
        </S.Footer>
      </S.Container>
    </S.Overlay>
  );
}
