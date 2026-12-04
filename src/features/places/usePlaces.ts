import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "../../components/Toast";
import type { Place } from "../../types";
import { useAuth } from "../auth/AuthContext";
import { mensagemDeErro } from "./erros";
import { placesApi } from "./placesApi";

// a chave inclui o usuário: trocar de conta nunca mostra o cache da conta anterior
function usePlacesKey() {
  const { user } = useAuth();
  return ["places", user?.id] as const;
}

export function usePlacesQuery() {
  const queryKey = usePlacesKey();
  return useQuery({ queryKey, queryFn: placesApi.list });
}

export function useAddPlace() {
  const qc = useQueryClient();
  const key = usePlacesKey();
  const toast = useToast();
  return useMutation({
    mutationFn: placesApi.add,
    onSuccess: (criado) => {
      qc.setQueryData<Place[]>(key, (atual = []) => [criado, ...atual]);
      toast(`"${criado.nome}" adicionado à comanda`);
    },
    onError: (e) => {
      console.error("Erro ao adicionar local", e);
      toast(mensagemDeErro(e, "Não foi possível salvar. Tente de novo."));
    },
  });
}

// atualiza a tela na hora e desfaz se o banco recusar
function useOtimista<V>(
  chamada: (v: V) => Promise<unknown>,
  aplicar: (lista: Place[], v: V) => Place[],
  msgErro: string
) {
  const qc = useQueryClient();
  const key = usePlacesKey();
  const toast = useToast();
  return useMutation({
    mutationFn: chamada,
    onMutate: async (v: V) => {
      await qc.cancelQueries({ queryKey: key });
      const anterior = qc.getQueryData<Place[]>(key);
      qc.setQueryData<Place[]>(key, (lista = []) => aplicar(lista, v));
      return { anterior };
    },
    onError: (e, _v, ctx) => {
      console.error(msgErro, e);
      qc.setQueryData(key, ctx?.anterior);
      toast(msgErro);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}

export const useUpdateNota = () =>
  useOtimista<{ id: string; nota: number }>(
    ({ id, nota }) => placesApi.updateNota(id, nota),
    (lista, { id, nota }) => lista.map((p) => (p.id === id ? { ...p, nota } : p)),
    "Não foi possível salvar a edição."
  );

export const useRemovePlace = () =>
  useOtimista<string>(
    placesApi.remove,
    (lista, id) => lista.filter((p) => p.id !== id),
    "Não foi possível excluir."
  );
