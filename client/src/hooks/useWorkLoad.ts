import { useState, useCallback } from "react";
import { workLoadService } from "../services/workLoadService";

// Helper para pegar a data de hoje no formato YYYY-MM-DD
function getTodayIso() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const dayNum = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${dayNum}`;
}

export function useWorkLoad(barberId: string, serviceIds: string[]) {
  // Já inicia com a data de hoje para carregar os horários imediatamente
  const [date, setDate] = useState(getTodayIso);
  const [hours, setHours] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = useCallback(
    async (selectedDate: string) => {
      setDate(selectedDate);

      if (!selectedDate || !barberId || serviceIds.length === 0) {
        setHours([]);
        return;
      }

      setLoading(true);

      try {
        const data = await workLoadService.listWorkLoadService(
          barberId,
          serviceIds,
          selectedDate
        );
        setHours(data);
      } catch (error) {
        console.error("Erro ao buscar carga de horários disponíveis:", error);
        setHours([]);
      } finally {
        setLoading(false);
      }
    },
    [barberId, serviceIds]
  );

  return {
    date,
    hours,
    loading,
    handleSearch,
  };
}