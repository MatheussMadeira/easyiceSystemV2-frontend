import React, { useEffect, useState, useMemo } from "react";
import { Search } from "lucide-react";
import * as S from "./styles";
import { createPortal } from "react-dom";

const ModalDashboard = ({ isOpen, onClose, title, ordensFiltradas }) => {
  const [filtro, setFiltro] = useState("");

  // Reseta o filtro ao abrir/fechar
  useEffect(() => {
    if (!isOpen) setFiltro("");
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Filtra por qualquer campo relevante
  const ordensFiltradas_local = useMemo(() => {
    if (!filtro.trim()) return ordensFiltradas;

    const termo = filtro.toLowerCase().trim();
    return ordensFiltradas.filter((os) =>
      [
        os.equipamento,
        os.solicitante,
        os.executor,
        os.setor,
        os.numeroOS?.toString(),
        os.descricaoAbertura,
      ]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo))
    );
  }, [filtro, ordensFiltradas]);

  if (!isOpen) return null;

  return createPortal(
    <S.Overlay onClick={onClose}>
      <S.ModalContainer onClick={(e) => e.stopPropagation()}>
        <S.Header>
          <div>
            <h2>{title}</h2>
            <p>
              Exibindo{" "}
              <strong style={{ color: "#fafafa" }}>
                {ordensFiltradas_local.length}
              </strong>{" "}
              de {ordensFiltradas.length} ordens.
            </p>
          </div>
          <button onClick={onClose}>&times;</button>
        </S.Header>

        {/* ← Input de filtro */}
        <S.FiltroWrapper>
          <Search size={16} color="#71717a" />
          <input
            type="text"
            placeholder="Filtrar por equipamento, solicitante, executor, setor ou nº OS..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
          {filtro && <button onClick={() => setFiltro("")}>✕</button>}
        </S.FiltroWrapper>

        <S.Body>
          <S.TabelaCustom>
            <thead>
              <tr>
                <th style={{ width: "80px" }}>OS</th>
                <th style={{ width: "220px" }}>Setor / Equip.</th>
                <th>Solicitante</th>
                <th>Descrição Abertura</th>
                <th>Processo / Fechamento</th>
                <th style={{ textAlign: "center" }}>Data</th>
              </tr>
            </thead>
            <tbody>
              {ordensFiltradas_local.length > 0 ? (
                ordensFiltradas_local.map((os) => (
                  <tr key={os._id}>
                    <td className="os-number">#{os.numeroOS}</td>
                    <td>
                      <div style={{ fontWeight: "500" }}>{os.setor}</div>
                      <div style={{ fontSize: "11px", color: "#71717a" }}>
                        {os.equipamento}
                      </div>
                    </td>
                    <td>{os.solicitante}</td>
                    <td>
                      <S.DescricaoContainer>
                        {os.descricaoAbertura || "—"}
                      </S.DescricaoContainer>
                    </td>
                    <td>
                      <S.DescricaoContainer style={{ color: "#3b82f6" }}>
                        {os.situacao !== "EM ABERTO"
                          ? os.descricaoFechamento ||
                            os.descricaoProcesso ||
                            "Sem registros"
                          : "Aguardando..."}
                      </S.DescricaoContainer>
                    </td>
                    <td
                      style={{
                        textAlign: "center",
                        fontSize: "11px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {new Date(os.createdAt).toLocaleDateString("pt-BR")}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    style={{
                      textAlign: "center",
                      padding: "40px",
                      color: "#71717a",
                    }}
                  >
                    {filtro
                      ? `Nenhum resultado para "${filtro}".`
                      : "Nenhuma ordem encontrada para este status no período."}
                  </td>
                </tr>
              )}
            </tbody>
          </S.TabelaCustom>
        </S.Body>

        <S.Footer>
          <S.BotaoFechar onClick={onClose}>Fechar</S.BotaoFechar>
        </S.Footer>
      </S.ModalContainer>
    </S.Overlay>,
    document.body
  );
};

export default ModalDashboard;
