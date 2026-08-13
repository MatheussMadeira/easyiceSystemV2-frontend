import React, { useState } from "react";
import * as S from "./styles";
import {
  useGetEquipamentos,
  useMutateEquipamento,
} from "../../hooks/useEquipamentos";
import { useOS } from "../../hooks/useOS";
import ModalBase from "../../components/Modal/ModalBase";
import { Plus, Edit, Trash2, Search, Settings2 } from "lucide-react";
import Swal from "sweetalert2";
import MenuGlobal from "../../components/MenuHamburguer/menu.jsx";
export default function GerenciarEquipamento() {
  const [filtro, setFiltro] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [equipamentoSelecionado, setEquipamentoSelecionado] = useState(null);
  const [dadosModal, setDadosModal] = useState({
    numero: "",
    nome: "",
    setor: "",
  });

  const { data: equipamentos = [], isLoading } = useGetEquipamentos();
  const { opcoes } = useOS();

  const {
    useCriarEquipamento,
    useAtualizarEquipamento,
    useDeletarEquipamento,
    isCreatingEqp,
    isUpdatingEqp,
  } = useMutateEquipamento();

  const handleAbrirModal = (eq = null) => {
    if (eq) {
      setEquipamentoSelecionado(eq);
      setDadosModal({
        numero: eq.numero,
        nome: eq.nome,
        setor: eq.setor,
      });
    } else {
      const proximo = calcularProximo();

      setEquipamentoSelecionado(null);
      setDadosModal({
        numero: proximo,
        nome: "",
        setor: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      if (equipamentoSelecionado) {
        // Edição
        await useAtualizarEquipamento({
          id: equipamentoSelecionado._id,
          dados: dadosModal,
        });
      } else {
        await useCriarEquipamento(dadosModal);
      }

      setIsModalOpen(false);
      Swal.fire({
        icon: "success",
        title: "Sucesso!",
        text: "Equipamento salvo com sucesso.",
        background: "#09090b",
        color: "#fafafa",
        confirmButtonColor: "#10b981",
      });
    } catch (err) {
      const msgErro =
        err.response?.data?.erro || "Ocorreu um erro ao salvar o equipamento.";

      Swal.fire({
        icon: "error",
        title: "Erro de Validação",
        text: msgErro,
        background: "#09090b",
        color: "#fafafa",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  const handleDeletar = (id) => {
    Swal.fire({
      title: "Remover Máquina?",
      text: "Isso pode afetar o histórico de OS's vinculadas.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Sim, remover",
      cancelButtonText: "Cancelar",
    }).then(async (result) => {
      if (result.isConfirmed) {
        await useDeletarEquipamento(id);
        Swal.fire("Deletado!", "Equipamento removido.", "success");
      }
    });
  };

  const fields = [
    {
      name: "numero",
      label: "Número da Máquina (TAG Automática)",
      type: "text",
      disabled: true,
    },
    {
      name: "nome",
      label: "Nome da Máquina",
      type: "text",
      placeholder: "Ex: Tina de Gelo, Compressor 01...",
    },
    {
      name: "setor",
      label: "Setor Responsável",
      type: "popover",
      options: opcoes.setores.map((s) => ({ label: s, value: s })),
    },
  ];
  const calcularProximo = () => {
    if (equipamentos.length === 0) return 1;
    const numeros = equipamentos.map((e) => parseInt(e.numero) || 0);
    return Math.max(...numeros) + 1;
  };
  const equipamentosOrdenados = [...equipamentos].sort((a, b) => {
    return parseInt(b.numero) - parseInt(a.numero);
  });

  const equipamentosFiltrados = equipamentosOrdenados.filter(
    (eq) =>
      eq.nome.toLowerCase().includes(filtro.toLowerCase()) ||
      String(eq.numero).toLowerCase().includes(filtro.toLowerCase()) ||
      eq.setor.toLowerCase().includes(filtro.toLowerCase())
  );

  return (
    <>
      <S.Container>
        <MenuGlobal />
        <S.Header>
          <div className="titulo" style={{ paddingTop: "30px" }}>
            <Settings2 size={24} color="#3b82f6" />
            <h1>Gerenciamento de Ativos</h1>
          </div>
          <S.BotaoAdicionar onClick={() => handleAbrirModal()}>
            <Plus size={20} /> Adicionar Máquina
          </S.BotaoAdicionar>
        </S.Header>

        <S.SearchContainer>
          <Search size={18} color="#71717a" />
          <input
            placeholder="Filtrar por nome, tag ou setor..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
        </S.SearchContainer>

        <S.TabelaWrapper>
          {isLoading ? (
            <p>Carregando máquinas...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>TAG</th>
                  <th>EQUIPAMENTO</th>
                  <th>SETOR</th>
                  <th style={{ textAlign: "center" }}>AÇÕES</th>
                </tr>
              </thead>
              <tbody>
                {equipamentosFiltrados.map((eq) => (
                  <tr key={eq._id}>
                    <td>
                      <span className="tag-badge">{eq.numero}</span>
                    </td>
                    <td>{eq.nome}</td>
                    <td>{eq.setor}</td>
                    <td>
                      <S.AcoesContainer>
                        <button
                          onClick={() => handleAbrirModal(eq)}
                          title="Editar"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeletar(eq._id)}
                          className="delete"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </button>
                      </S.AcoesContainer>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </S.TabelaWrapper>

        <ModalBase
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={equipamentoSelecionado ? "Editar Ativo" : "Novo Ativo"}
          fields={fields}
          data={dadosModal}
          setData={setDadosModal}
          onSubmit={handleSubmit}
          isLoading={isCreatingEqp || isUpdatingEqp}
        />
      </S.Container>
    </>
  );
}
