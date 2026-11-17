'use client';

import { useState, useCallback } from "react";
import { workLoadService } from "@/services/workLoadService";
import { CreateWorkLoadPayload, ListWorkLoadParams } from "@/types/workLoad";

export function useWorkLoad(barberId?: string, serviceIds: string[] = []) {
  const [workLoads, setWorkLoads] = useState<any[]>([]);
  const [hours, setHours] = useState<string[]>([]);
  const [date, setDate] = useState<string>(""); // Estado da data selecionada
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // 1. Busca os horários de expediente cadastrados (para a página /workload)
  const fetchWorkLoads = useCallback(async () => {
    try {
      setLoading(true);
      const data = await workLoadService.listAllWorkLoads();
      setWorkLoads(data);
    } catch (err) {
      console.error("Erro ao buscar horários de expediente:", err);
      setWorkLoads([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Busca os horários livres para agendamento (para a modal de agendamento)
  const handleSearch = useCallback(
    async (selectedDate: string, targetBarberId?: string, targetServiceIds?: string[]) => {
      const bId = targetBarberId || barberId;
      const sIds = targetServiceIds || serviceIds;

      if (!selectedDate || !bId || !sIds || sIds.length === 0) {
        setHours([]);
        return;
      }

      setDate(selectedDate); // Salva a data atual no hook
      setLoading(true);
      try {
        const data = await workLoadService.listWorkLoadService({
          barberId: bId,
          serviceIds: sIds,
          date: selectedDate,
        });
        setHours(data);
      } catch (err) {
        console.error("Erro ao buscar carga de horários disponíveis:", err);
        setHours([]);
      } finally {
        setLoading(false);
      }
    },
    [barberId, serviceIds]
  );

  // 3. Cadastra um novo horário de expediente
  async function createWorkLoad(payload: CreateWorkLoadPayload) {
    try {
      setActionLoading(true);
      setError(null);
      setSuccess(false);

      await workLoadService.create(payload);
      setSuccess(true);
      await fetchWorkLoads(); // Atualiza a lista automaticamente após criar
      return true;
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao cadastrar horário de trabalho.");
      return false;
    } finally {
      setActionLoading(false);
    }
  }

  // 4. Deleta um horário de expediente
  async function deleteWorkLoad(id: string) {
    try {
      setActionLoading(true);
      setError(null);

      await workLoadService.delete(id);
      setWorkLoads((prev) => prev.filter((item) => item.id !== id));
      return true;
    } catch (err: any) {
      setError(err.response?.data?.error || "Erro ao deletar horário.");
      return false;
    } finally {
      setActionLoading(false);
    }
  }

  function resetState() {
    setError(null);
    setSuccess(false);
  }

  return {
    workLoads,
    hours,
    date,      // <-- Exportando a data para o componente consumir
    setDate,   // <-- Exportando o setter caso precise alterar externamente
    loading,
    actionLoading,
    error,
    success,
    fetchWorkLoads,
    handleSearch,
    createWorkLoad,
    deleteWorkLoad,
    resetState,
  };
}