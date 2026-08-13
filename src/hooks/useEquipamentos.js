import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";

export const useGetEquipamentos = (setor) => {
  return useQuery({
    queryKey: ["equipamentos", setor],
    queryFn: async () => {
      const params = setor ? { setor } : {};
      const res = await api.get("/equipamentos", { params });
      return res.data;
    },
    staleTime: 1000 * 60 * 10,
  });
};

export const useMutateEquipamento = () => {
  const queryClient = useQueryClient();

  const criar = useMutation({
    mutationFn: async (dados) => {
      const res = await api.post("/equipamentos", dados);
      return res.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["equipamentos"] }),
  });

  const atualizar = useMutation({
    mutationFn: async ({ id, dados }) => {
      const res = await api.put(`/equipamentos/${id}`, dados);
      return res.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["equipamentos"] }),
  });

  const deletar = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/equipamentos/${id}`);
      return res.data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["equipamentos"] }),
  });

  return {
    useCriarEquipamento: criar.mutateAsync,
    useAtualizarEquipamento: atualizar.mutateAsync,
    useDeletarEquipamento: deletar.mutateAsync,
    isCreatingEqp: criar.isPending,
    isUpdatingEqp: atualizar.isPending,
    isDeletingEqp: deletar.isPending,
  };
};
