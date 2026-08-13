import React from "react";
import * as S from "./styles";
import { DatePicker, ConfigProvider, theme } from "antd";
import ptBR from "antd/lib/locale/pt_BR";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";

export default function FiltroAvancado({
  opcoes,
  filtros,
  toggleFiltro,
  setFiltros,
  onClose,
  camposVisiveis = [
    "situacao",
    "setor",
    "solicitante",
    "executor",
    "prioridade",
  ],
}) {
  console.log("Opções recebidas no filtro:", opcoes);
  const getIniciais = (nome) => {
    if (!nome || typeof nome !== "string") return "?";
    const partes = nome.trim().split(" ");
    if (partes.length > 1) {
      return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
    }
    return nome.length > 1
      ? nome.substring(0, 2).toUpperCase()
      : nome[0].toUpperCase();
  };
  const ColunaFiltro = ({ titulo, itens, categoria, comIniciais = false }) => (
    <S.FiltroColuna>
      <h4>{titulo}</h4>
      <S.FiltroListaScroll>
        {itens?.map((item, idx) => {
          const label = typeof item === "object" ? item.label : item;
          const value = typeof item === "object" ? item.value : item;

          return (
            <S.FiltroItem
              key={`${categoria}-${idx}`}
              $active={filtros[categoria]?.includes(value)}
              onClick={() => toggleFiltro(categoria, value)}
            >
              {comIniciais && (
                <S.AvatarIniciais>{getIniciais(label)}</S.AvatarIniciais>
              )}
              <span>{label}</span>
            </S.FiltroItem>
          );
        })}
      </S.FiltroListaScroll>
    </S.FiltroColuna>
  );
  const { RangePicker } = DatePicker;
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 998,
          background: "transparent",
        }}
      />

      <S.PopoverFiltroWrapper style={{ zIndex: 999 }}>
        <S.PopoverHeader
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
          <span
            style={{ color: "#fff", fontWeight: "bold", whiteSpace: "nowrap" }}
          >
            Filtros Avançados
          </span>

          <input
            type="text"
            placeholder="Filtrar por Nº de OS..."
            value={filtros.numeroOS || ""}
            onChange={(e) =>
              setFiltros((prev) => ({ ...prev, numeroOS: e.target.value }))
            }
            onClick={(e) => e.stopPropagation()}
            style={{
              flex: 1,
              margin: "0 20px",
              background: "#18181b",
              border: "1px solid #27272a",
              color: "#fff",
              padding: "8px 12px",
              borderRadius: "6px",
              outline: "none",
            }}
          />

          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "#71717a",
              cursor: "pointer",
              fontSize: "18px",
            }}
          >
            ✕
          </button>
        </S.PopoverHeader>

        <S.FiltroGridColunas
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${camposVisiveis.length}, 1fr)`,
            gap: "15px",
          }}
        >
          <S.FiltroColuna>
            <h4>Período</h4>
            <ConfigProvider
              locale={ptBR}
              theme={{
                algorithm: theme.darkAlgorithm,
                token: {
                  colorPrimary: "#3b82f6",
                  colorBgContainer: "#18181b",
                  colorBgElevated: "#1c1c1f",
                  colorBorder: "#27272a",
                  colorText: "#fafafa",
                  colorTextPlaceholder: "#71717a",
                },
              }}
            >
              <RangePicker
                placeholder={["Início", "Fim"]}
                format="DD/MM/YYYY"
                allowClear
                value={
                  filtros.dataInicio
                    ? [dayjs(filtros.dataInicio), dayjs(filtros.dataFim)]
                    : null
                }
                style={{
                  width: "100%",
                  backgroundColor: "#18181b",
                  border: "1px solid #27272a",
                }}
                onChange={(dates) => {
                  if (dates) {
                    setFiltros((prev) => ({
                      ...prev,
                      dataInicio: dates[0].format("YYYY-MM-DD"),
                      dataFim: dates[1].format("YYYY-MM-DD"),
                    }));
                  } else {
                    setFiltros((prev) => ({
                      ...prev,
                      dataInicio: "",
                      dataFim: "",
                    }));
                  }
                }}
              />
            </ConfigProvider>
          </S.FiltroColuna>
          {camposVisiveis.includes("tipo") && (
            <ColunaFiltro
              titulo="Tipo de OS"
              categoria="tipo"
              itens={opcoes?.tipos || ["PREVENTIVA", "CORRETIVA"]}
            />
          )}
          {camposVisiveis.includes("situacao") && (
            <ColunaFiltro
              titulo="Situação"
              categoria="situacao"
              itens={[
                "EM ABERTO",
                "EM PROCESSO",
                "CONCLUÍDO",
                "PRONTO PARA FINALIZAÇÃO",
              ]}
              comIniciais
            />
          )}

          {camposVisiveis.includes("setor") && (
            <ColunaFiltro
              titulo="Setores"
              categoria="setor"
              itens={opcoes?.setores}
              comIniciais
            />
          )}

          {camposVisiveis.includes("solicitante") && (
            <ColunaFiltro
              titulo="Solicitantes"
              categoria="solicitante"
              itens={opcoes?.solicitantes}
              comIniciais
            />
          )}

          {camposVisiveis.includes("executor") && (
            <ColunaFiltro
              titulo="Executores"
              categoria="executor"
              itens={opcoes?.executores}
              comIniciais
            />
          )}

          {camposVisiveis.includes("prioridade") && (
            <ColunaFiltro
              titulo="Prioridade"
              categoria="prioridade"
              itens={[
                "Normal (Sequência de execução)",
                "Alta (No decorrer do dia)",
                "Emergencia (Atendimento Imediato)",
              ]}
              comIniciais
            />
          )}
        </S.FiltroGridColunas>
      </S.PopoverFiltroWrapper>
    </>
  );
}
