import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../services/api";
import MenuGlobal from "../../components/MenuHamburguer/menu.jsx";
import * as S from "./styles";
import { DatePicker, ConfigProvider, theme } from "antd";
import ptBR from "antd/lib/locale/pt_BR";
import dayjs from "dayjs";
import ModalDashboard from "../../components/ModalDashboard/ModalDashboard.jsx";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LabelList,
} from "recharts";
import {
  ClipboardList,
  CheckCircle,
  Clock,
  AlertTriangle,
  Zap,
} from "lucide-react";

const DashboardOS = () => {
  const [datas, setDatas] = useState({
    dataInicio: dayjs().startOf("month").format("YYYY-MM-DD"),
    dataFim: dayjs().endOf("month").format("YYYY-MM-DD"),
  });
  const { data: ordens = [], isLoading } = useQuery({
    queryKey: ["ordens", datas],
    queryFn: async () => {
      const res = await api.get("/os", {
        params: {
          dataInicio: datas.dataInicio,
          dataFim: datas.dataFim,
        },
      });
      return res.data;
    },
    staleTime: 0,
  });
  const [buscaEquipamento, setBuscaEquipamento] = useState("");
  const [isModalDestaqueOpen, setIsModalDestaqueOpen] = useState(false);
  const [dadosModalDestaque, setDadosModalDestaque] = useState({
    title: "",
    lista: [],
  });

  const abrirDetalhesStatus = (statusNome) => {
    let filtradas = [];

    if (statusNome === "TOTAL") {
      filtradas = ordens;
    } else {
      filtradas = ordens.filter(
        (os) =>
          os.situacao?.toString().toUpperCase().trim() ===
          statusNome.toUpperCase().trim()
      );
    }

    setDadosModalDestaque({
      title:
        statusNome === "TOTAL"
          ? "Todas as OS do Período"
          : `OS Status: ${statusNome}`,
      lista: filtradas,
    });
    setIsModalDestaqueOpen(true);
  };
  const { RangePicker } = DatePicker;
  const formatarTempo = (minutos) => {
    if (minutos < 60) return `${minutos}min`;
    const horas = Math.floor(minutos / 60);
    const minRestantes = minutos % 60;
    return `${horas}h ${minRestantes}m`;
  };
  const stats = useMemo(() => {
    const ultimasOrdens = [...ordens].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    const normalizarPalavra = (txt) =>
      txt ? txt.toString().toUpperCase().trim() : "OUTROS";

    const total = ultimasOrdens.length;
    const concluidas = ultimasOrdens.filter(
      (os) => os.situacao === "CONCLUÍDO"
    ).length;
    const emAberto = ultimasOrdens.filter(
      (os) => os.situacao === "EM ABERTO"
    ).length;
    const emProcesso = ultimasOrdens.filter(
      (os) => os.situacao === "EM PROCESSO"
    ).length;
    const prontoParaFinalizacao = ultimasOrdens.filter(
      (os) => os.situacao === "PRONTO PARA FINALIZAÇÃO"
    ).length;

    const dadosPizza = [
      { name: "Concluído", value: concluidas, color: "#10b981" },
      { name: "Em Aberto", value: emAberto, color: "#f59e0b" },
      { name: "Em Processo", value: emProcesso, color: "#3b82f6" },
      {
        name: "Pronto para finalizar",
        value: prontoParaFinalizacao,
        color: "#a0b910",
      },
    ];

    const prioridadeMap = ultimasOrdens.reduce((acc, os) => {
      const prio = normalizarPalavra(os.prioridade?.split(" ")[0]);
      acc[prio] = (acc[prio] || 0) + 1;
      return acc;
    }, {});

    const dadosPrioridade = Object.keys(prioridadeMap)
      .map((prio) => ({
        name: prio,
        quantidade: prioridadeMap[prio],
        percentual:
          total > 0 ? ((prioridadeMap[prio] / total) * 100).toFixed(1) : 0,
      }))
      .sort((a, b) => b.quantidade - a.quantidade);

    const executoresMap = ultimasOrdens.reduce((acc, os) => {
      if (os.situacao === "CONCLUÍDO" && os.executor) {
        const nome = normalizarPalavra(os.executor);
        acc[nome] = (acc[nome] || 0) + 1;
      }

      return acc;
    }, {});

    const rankingExecutores = Object.keys(executoresMap)
      .map((nome) => ({ nome, total: executoresMap[nome] }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const solicitantesMap = ultimasOrdens.reduce((acc, os) => {
      const nome = normalizarPalavra(os.solicitante);
      acc[nome] = (acc[nome] || 0) + 1;
      return acc;
    }, {});

    const rankingSolicitantes = Object.keys(solicitantesMap)
      .map((nome) => ({ nome, total: solicitantesMap[nome] }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const setoresMap = ultimasOrdens.reduce((acc, os) => {
      const nomeSetor = normalizarPalavra(os.setor);
      const status = os.situacao?.toUpperCase().trim() || "OUTROS";

      if (!acc[nomeSetor]) {
        acc[nomeSetor] = {
          name: nomeSetor,
          "EM ABERTO": 0,
          "EM PROCESSO": 0,
          "PRONTO PARA FINALIZAÇÃO": 0,
          CONCLUÍDO: 0,
          total: 0,
        };
      }

      if (acc[nomeSetor][status] !== undefined) {
        acc[nomeSetor][status]++;
      }
      acc[nomeSetor].total++;

      return acc;
    }, {});
    const dadosBarrasSetor = Object.values(setoresMap).sort(
      (a, b) => b.total - a.total
    );

    const dadosBarras = Object.keys(setoresMap)
      .map((name) => ({ name, quantidade: setoresMap[name] }))
      .sort((a, b) => b.quantidade - a.quantidade);
    const prepararDadosGrafico = (ordensParaFiltrar) => {
      const dados = {};

      console.log("--- DEBUG DASHBOARD EASY ICE ---");
      console.log(
        "Total de OS recebidas para o gráfico:",
        ordensParaFiltrar.length
      );

      ordensParaFiltrar.forEach((os) => {
        if (os.dataParaConcluir && os.dataFechamento) {
          const inicio = new Date(os.dataParaConcluir);
          const fim = new Date(os.dataFechamento);

          const diffMs = fim.getTime() - inicio.getTime();
          const diffMinutos = Math.floor(diffMs / 60000);

          console.log(`OS #${os.numeroOS} | Solicitante: ${os.solicitante}`);
          console.log(
            `  > Pronto em: ${
              os.dataParaConcluir
            } (Objeto: ${inicio.toISOString()})`
          );
          console.log(
            `  > Fechado em: ${
              os.dataFechamento
            } (Objeto: ${fim.toISOString()})`
          );
          console.log(
            `  > Diferença Calculada: ${diffMinutos} minutos (${(
              diffMinutos / 60
            ).toFixed(2)} horas)`
          );

          const nome = os.solicitante
            ? os.solicitante.toString().toUpperCase().trim()
            : "OUTROS";

          if (!dados[nome]) {
            dados[nome] = { totalMinutos: 0, qtd: 0 };
          }

          dados[nome].totalMinutos += diffMinutos;
          dados[nome].qtd += 1;
        }
      });

      const resultadoFinal = Object.values(dados).map((item, index) => ({
        name: Object.keys(dados)[index],
        media: Math.round(item.totalMinutos / item.qtd),
        quantidadeOS: item.qtd,
      }));

      return resultadoFinal.sort((a, b) => b.media - a.media);
    };
    console.log("Status únicos encontrados nas OS:", [
      ...new Set(ultimasOrdens.map((os) => os.situacao)),
    ]);
    const equipamentosMap = ultimasOrdens.reduce((acc, os) => {
      const equip = (os.equipamento || "Não informado")
        .trim()
        .toUpperCase()
        .replace(/\s+/g, " ");

      const setor = (os.setor || "Sem setor")
        .trim()
        .toUpperCase()
        .replace(/\s+/g, " ");

      const chave = `${equip}__${setor}`;

      if (!acc[chave]) {
        acc[chave] = {
          nome: equip,
          setor: setor,
          total: 0,
          concluidas: 0,
          abertas: 0,
          emProcesso: 0,
        };
      }
      acc[chave].total++;
      if (os.situacao === "CONCLUÍDO") acc[chave].concluidas++;
      else if (os.situacao === "EM ABERTO") acc[chave].abertas++;
      else if (os.situacao === "EM PROCESSO") acc[chave].emProcesso++;

      return acc;
    }, {});
    const rankingEquipamentos = Object.values(equipamentosMap).sort(
      (a, b) => b.total - a.total
    );
    return {
      total,
      concluidas,
      emAberto,
      emProcesso,
      dadosPizza,
      dadosBarras,
      dadosPrioridade,
      rankingExecutores,
      prontoParaFinalizacao,
      dadosBarrasSetor,
      rankingSolicitantes,
      rankingEquipamentos,
      dadosAprovacao: prepararDadosGrafico(ultimasOrdens),
    };
  }, [ordens, datas]);

  return (
    <S.Container>
      <MenuGlobal />
      <S.Content>
        <S.Header>
          <div>
            <h1>Dashboard Gerencial</h1>
            <p>
              Análise do período:{" "}
              <strong>{dayjs(datas.dataInicio).format("DD/MM/YYYY")}</strong>{" "}
              até <strong>{dayjs(datas.dataFim).format("DD/MM/YYYY")}</strong>
            </p>
          </div>

          <S.FiltroContainer>
            <S.FiltroGroup>
              <S.FiltroLabel>Período de Análise</S.FiltroLabel>
              <ConfigProvider
                locale={ptBR}
                theme={{
                  algorithm: theme.darkAlgorithm,
                  token: {
                    colorPrimary: "#3b82f6",
                    colorBgContainer: "#18181b",
                  },
                }}
              >
                <RangePicker
                  value={[dayjs(datas.dataInicio), dayjs(datas.dataFim)]}
                  format="DD/MM/YYYY"
                  allowClear={false}
                  onChange={(val) => {
                    if (val) {
                      setDatas({
                        dataInicio: val[0].format("YYYY-MM-DD"),
                        dataFim: val[1].format("YYYY-MM-DD"),
                      });
                    }
                  }}
                  style={{
                    backgroundColor: "#18181b",
                    border: "1px solid #27272a",
                    height: "40px",
                  }}
                />
              </ConfigProvider>
            </S.FiltroGroup>
          </S.FiltroContainer>
        </S.Header>

        <S.GridCards>
          <S.Card>
            <div className="icon">
              <ClipboardList size={24} />
            </div>
            <div>
              <span>Amostra Analisada</span>
              <h3>{stats.total} OS</h3>
            </div>
          </S.Card>
          <S.Card
            color="#10b981"
            onClick={() => abrirDetalhesStatus("CONCLUÍDO")}
            style={{ cursor: "pointer" }}
          >
            {" "}
            <div className="icon">
              <CheckCircle size={24} />
            </div>
            <div>
              <span>Concluídas</span>
              <h3>{stats.concluidas}</h3>
            </div>
          </S.Card>
          <S.Card
            color="#f59e0b"
            onClick={() => abrirDetalhesStatus("EM ABERTO")}
            style={{ cursor: "pointer" }}
          >
            {" "}
            <div className="icon">
              <Clock size={24} />
            </div>
            <div>
              <span>Em Aberto</span>
              <h3>{stats.emAberto}</h3>
            </div>
          </S.Card>
          <S.Card
            color="#3b82f6"
            onClick={() => abrirDetalhesStatus("EM PROCESSO")}
            style={{ cursor: "pointer" }}
          >
            {" "}
            <div className="icon">
              <AlertTriangle size={24} />
            </div>
            <div>
              <span>Em Processo</span>
              <h3>{stats.emProcesso}</h3>
            </div>
          </S.Card>
          <S.Card
            color="#a0b910"
            onClick={() => abrirDetalhesStatus("PRONTO PARA FINALIZAÇÃO")}
            style={{ cursor: "pointer" }}
          >
            {" "}
            <div className="icon">
              <CheckCircle size={24} />
            </div>
            <div>
              <span>Pronto para finalizar</span>
              <h3>{stats.prontoParaFinalizacao}</h3>
            </div>
          </S.Card>
        </S.GridCards>

        <S.GridFullWidth>
          <S.ChartBox>
            <div style={{ marginBottom: "20px" }}>
              <h3>Status das Ordens por Setor</h3>
              <p style={{ fontSize: "11px", color: "#71717a" }}>
                Detalhamento por departamento no período selecionado
              </p>
            </div>

            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={stats.dadosBarrasSetor}
                margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#27272a"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#a1a1aa"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis
                  stroke="#a1a1aa"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: "8px",
                  }}
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ paddingBottom: "20px" }}
                />

                <Bar
                  dataKey="EM ABERTO"
                  name="Aberto"
                  fill="#f59e0b"
                  radius={[3, 3, 0, 0]}
                  barSize={15}
                />
                <Bar
                  dataKey="EM PROCESSO"
                  name="Em Processo"
                  fill="#3b82f6"
                  radius={[3, 3, 0, 0]}
                  barSize={15}
                />
                <Bar
                  dataKey="PRONTO PARA FINALIZAÇÃO"
                  name="Pronto"
                  fill="#a0b910"
                  radius={[3, 3, 0, 0]}
                  barSize={15}
                />
                <Bar
                  dataKey="CONCLUÍDO"
                  name="Concluído"
                  fill="#10b981"
                  radius={[3, 3, 0, 0]}
                  barSize={15}
                />
              </BarChart>
            </ResponsiveContainer>
          </S.ChartBox>
        </S.GridFullWidth>
        <S.GridCharts>
          <S.ChartBox>
            <h3>Distribuição Geral por Situação</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.dadosPizza}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.dadosPizza.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </S.ChartBox>

          <S.ChartBox>
            <h3>Tempo Médio de Aprovação</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={stats.dadosAprovacao}
                layout="vertical"
                margin={{ left: 20, right: 40 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#27272a"
                  horizontal={false}
                />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#a1a1aa"
                  fontSize={10}
                  width={80}
                />
                <Tooltip
                  cursor={{ fill: "#27272a" }}
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: "8px",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.5)",
                  }}
                  itemStyle={{
                    fontSize: "12px",
                    fontWeight: "500",
                  }}
                  labelStyle={{
                    color: "#a1a1aa",
                    marginBottom: "4px",
                    fontWeight: "bold",
                  }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div
                          style={{
                            backgroundColor: "#18181b",
                            padding: "10px",
                            border: "1px solid #3f3f46",
                            borderRadius: "8px",
                          }}
                        >
                          <p
                            style={{
                              color: "#a1a1aa",
                              marginBottom: "4px",
                              fontWeight: "bold",
                            }}
                          >
                            {label}
                          </p>
                          <p style={{ color: "#fafafa", margin: 0 }}>
                            Média:{" "}
                            <span style={{ color: payload[0].color }}>
                              {formatarTempo(data.media)}
                            </span>
                          </p>
                          <p
                            style={{
                              color: "#71717a",
                              fontSize: "13px",
                              margin: "4px 0 0 0",
                            }}
                          >
                            Total de OS: <strong>{data.quantidadeOS}</strong>
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="media" radius={[0, 4, 4, 0]} barSize={15}>
                  {stats.dadosAprovacao.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.media > 240
                          ? "#ef4444"
                          : entry.media > 60
                          ? "#f59e0b"
                          : "#10b981"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </S.ChartBox>
        </S.GridCharts>
        <S.GridFullWidth>
          <S.ChartBox>
            {/* Header */}
            <S.EquipHeader>
              <div>
                <h3>Recorrência por Equipamento</h3>
                <p style={{ fontSize: "11px", color: "#71717a" }}>
                  {stats.rankingEquipamentos.length} equipamentos com OS no
                  período
                </p>
              </div>
              <S.EquipSearch>
                <input
                  placeholder="Buscar equipamento..."
                  value={buscaEquipamento}
                  onChange={(e) => setBuscaEquipamento(e.target.value)}
                />
              </S.EquipSearch>
            </S.EquipHeader>

            {/* Tabela */}
            <S.EquipTableWrapper>
              <S.EquipTable>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Equipamento e Setor</th>
                    <th style={{ textAlign: "center" }}>Total</th>
                    <th style={{ textAlign: "center" }}>Concluídas</th>
                    <th style={{ textAlign: "center" }}>Em Aberto</th>
                    <th style={{ textAlign: "center" }}>Em Processo</th>
                    <th>Recorrência</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.rankingEquipamentos
                    .filter(
                      (e) =>
                        e.nome
                          .toLowerCase()
                          .includes(buscaEquipamento.toLowerCase()) ||
                        e.setor
                          .toLowerCase()
                          .includes(buscaEquipamento.toLowerCase())
                    )
                    .map((equip, index) => {
                      const pct =
                        stats.total > 0
                          ? ((equip.total / stats.total) * 100).toFixed(1)
                          : 0;
                      return (
                        <S.EquipRow
                          key={`${equip.nome}__${equip.setor}`}
                          onClick={() => {
                            const osDoEquip = ordens.filter(
                              (os) =>
                                (os.equipamento || "")
                                  .trim()
                                  .toUpperCase()
                                  .replace(/\s+/g, " ") === equip.nome &&
                                (os.setor || "")
                                  .trim()
                                  .toUpperCase()
                                  .replace(/\s+/g, " ") === equip.setor
                            );
                            setDadosModalDestaque({
                              title: `📋 OS — ${equip.nome}`,
                              lista: osDoEquip,
                            });
                            setIsModalDestaqueOpen(true);
                          }}
                        >
                          <td>
                            <S.EquipRank $top={index < 3}>
                              {index + 1}º
                            </S.EquipRank>
                          </td>
                          <td>
                            <strong style={{ fontSize: "13px" }}>
                              {equip.nome}
                            </strong>
                            <div style={{ fontSize: "11px", color: "#71717a" }}>
                              {equip.setor}
                            </div>
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <S.EquipBadge $color="#a1a1aa">
                              {equip.total}
                            </S.EquipBadge>
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <S.EquipBadge $color="#10b981">
                              {equip.concluidas}
                            </S.EquipBadge>
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <S.EquipBadge $color="#f59e0b">
                              {equip.abertas}
                            </S.EquipBadge>
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <S.EquipBadge $color="#3b82f6">
                              {equip.emProcesso}
                            </S.EquipBadge>
                          </td>
                          <td>
                            <S.EquipBar>
                              <div
                                style={{
                                  width: `${pct}%`,
                                  background:
                                    equip.total > 5
                                      ? "#ef4444"
                                      : equip.total > 2
                                      ? "#f59e0b"
                                      : "#10b981",
                                }}
                              />
                              <span>{pct}%</span>
                            </S.EquipBar>
                          </td>
                        </S.EquipRow>
                      );
                    })}
                </tbody>
              </S.EquipTable>
            </S.EquipTableWrapper>
          </S.ChartBox>
        </S.GridFullWidth>
        <S.GridChartsMetade>
          <S.ChartBox>
            <h3>OS por Prioridade (Percentual)</h3>
            <S.PriorityList>
              {stats.dadosPrioridade.map((item) => (
                <S.PriorityItem key={item.name}>
                  <div className="info">
                    <span>{item.name}</span>
                    <span>{item.percentual}%</span>
                  </div>
                  <S.ProgressBar>
                    <div
                      className="fill"
                      style={{
                        width: `${item.percentual}%`,
                        backgroundColor: item.name.includes("EMERGENCIA")
                          ? "#ef4444"
                          : item.name.includes("ALTA")
                          ? "#f59e0b"
                          : "#3b82f6",
                      }}
                    />
                  </S.ProgressBar>
                </S.PriorityItem>
              ))}
            </S.PriorityList>
          </S.ChartBox>

          <S.ColunaDireitaEmpilhada>
            <S.ChartBoxDouble>
              <h3>Top 5 Executores (Concluídas)</h3>
              <S.ExecutorTable>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th style={{ textAlign: "right" }}>Qtd</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.rankingExecutores.map((exec, index) => (
                    <tr key={index}>
                      <td>{exec.nome}</td>
                      <td
                        style={{
                          textAlign: "right",
                          color: "#10b981",
                          fontWeight: "bold",
                        }}
                      >
                        {exec.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </S.ExecutorTable>
            </S.ChartBoxDouble>

            <S.ChartBoxDouble>
              <h3>Top 5 Solicitantes (Aberturas)</h3>
              <S.ExecutorTable>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th style={{ textAlign: "right" }}>Qtd</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.rankingSolicitantes.map((sol, index) => (
                    <tr key={index}>
                      <td>{sol.nome}</td>
                      <td
                        style={{
                          textAlign: "right",
                          color: "#3b82f6",
                          fontWeight: "bold",
                        }}
                      >
                        {sol.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </S.ExecutorTable>
            </S.ChartBoxDouble>
          </S.ColunaDireitaEmpilhada>
        </S.GridChartsMetade>
      </S.Content>
      <ModalDashboard
        isOpen={isModalDestaqueOpen}
        onClose={() => setIsModalDestaqueOpen(false)}
        title={dadosModalDestaque.title}
        ordensFiltradas={dadosModalDestaque.lista}
      />
    </S.Container>
  );
};

export default DashboardOS;
