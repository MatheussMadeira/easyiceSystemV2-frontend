import React, { useEffect, useState } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";
import api from "../../services/api";
import * as S from "./styles";
import { copiarTexto } from "../../notificacoes/canalManual";

/**
 * Resumo único das OS pendentes para colar no grupo — recuperação do passivo
 * de OS que ficaram sem aviso. O texto vem pronto do backend e pode ser
 * editado aqui (ex.: tirar uma OS) antes de copiar.
 */
export default function ResumoPendentesModal({ isOpen, onClose }) {
  const [agruparPor, setAgruparPor] = useState("executor");
  const [desde, setDesde] = useState("");
  const [tipo, setTipo] = useState("");
  const [texto, setTexto] = useState("");
  const [total, setTotal] = useState(0);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState(false);

  const carregar = async () => {
    setCarregando(true);
    setErro("");
    setCopiado(false);
    try {
      const { data } = await api.get("/os/notificacoes/resumo-pendentes", {
        params: {
          agruparPor,
          ...(desde ? { desde } : {}),
          ...(tipo ? { tipo } : {}),
        },
      });
      setTexto(data.texto);
      setTotal(data.total);
    } catch (err) {
      setErro(err.response?.data?.erro || "Não foi possível gerar o resumo.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    if (isOpen) carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, agruparPor, desde, tipo]);

  if (!isOpen) return null;

  const copiar = async () => {
    if (await copiarTexto(texto)) setCopiado(true);
  };

  return (
    <S.Overlay onClick={onClose}>
      <S.Container onClick={(e) => e.stopPropagation()}>
        <S.Header>
          <div>
            <h2>Resumo de OS pendentes</h2>
            <p>
              Uma mensagem só com as OS ainda não concluídas, para avisar o
              grupo manualmente. Você pode ajustar o texto antes de copiar.
            </p>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Fechar">
            &times;
          </button>
        </S.Header>

        <S.Body>
          <S.Controles>
            <label>
              Agrupar por
              <select
                value={agruparPor}
                onChange={(e) => setAgruparPor(e.target.value)}
              >
                <option value="executor">Executor</option>
                <option value="prioridade">Prioridade</option>
              </select>
            </label>
            <label>
              Abertas desde
              <input
                type="date"
                value={desde}
                onChange={(e) => setDesde(e.target.value)}
              />
            </label>
            <label>
              Tipo
              <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                <option value="">Todas</option>
                <option value="CORRETIVA">Corretivas</option>
                <option value="PREVENTIVA">Preventivas</option>
              </select>
            </label>
            <S.BotaoAcao onClick={carregar} disabled={carregando}>
              <RefreshCw size={14} /> Atualizar
            </S.BotaoAcao>
          </S.Controles>

          {erro ? (
            <S.Aviso style={{ color: "#ef4444" }}>{erro}</S.Aviso>
          ) : (
            <S.Aviso>
              {carregando
                ? "Gerando resumo..."
                : `${total} OS pendente${total === 1 ? "" : "s"} no resumo.`}
            </S.Aviso>
          )}

          <S.TextoEditavel
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setCopiado(false);
            }}
            disabled={carregando}
          />
        </S.Body>

        <S.Footer>
          <S.BotaoAcao
            $tipo="grupo"
            onClick={copiar}
            disabled={carregando || !texto}
          >
            {copiado ? <Check size={15} /> : <Copy size={15} />}
            {copiado ? "Resumo copiado!" : "Copiar Resumo"}
          </S.BotaoAcao>
          <S.BotaoFechar onClick={onClose}>Fechar</S.BotaoFechar>
        </S.Footer>
      </S.Container>
    </S.Overlay>
  );
}
